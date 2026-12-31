//! Platform-independent Lingo Quest state and legacy-save migration.
//! Unknown legacy fields are retained so new Rust builds do not discard progress.

use serde::{Deserialize, Serialize};
use serde_json::{Map, Value};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct Progress {
    #[serde(default = "default_learning_language")]
    pub lang: String,
    #[serde(default = "default_native_language")]
    pub native_lang: String,
    #[serde(default)]
    pub xp: u64,
    #[serde(default)]
    pub streak: u32,
    #[serde(default, rename = "maxs")]
    pub max_streak: u32,
    #[serde(default)]
    pub gems: u64,
    #[serde(default)]
    pub done: Map<String, Value>,
    #[serde(default, rename = "miss")]
    pub missed: Map<String, Value>,
    #[serde(default)]
    pub srs: Map<String, Value>,
    #[serde(flatten)]
    pub extra: Map<String, Value>,
}

fn default_learning_language() -> String { "es".into() }
fn default_native_language() -> String { "sl".into() }

impl Default for Progress {
    fn default() -> Self {
        Self {
            lang: default_learning_language(),
            native_lang: default_native_language(),
            xp: 0,
            streak: 0,
            max_streak: 0,
            gems: 0,
            done: Map::new(),
            missed: Map::new(),
            srs: Map::new(),
            extra: Map::new(),
        }
    }
}

pub fn import_legacy_save(json: &str) -> Result<Progress, serde_json::Error> {
    let value: Value = serde_json::from_str(json)?;
    match value {
        Value::Object(_) => serde_json::from_value(value),
        _ => serde_json::from_str("{}"),
    }
}

pub fn merge_progress(local: &Progress, remote: &Progress) -> Progress {
    let mut merged = remote.clone();
    merged.lang = local.lang.clone();
    merged.native_lang = local.native_lang.clone();
    merged.xp = local.xp.max(remote.xp);
    merged.gems = local.gems.max(remote.gems);
    merged.streak = local.streak.max(remote.streak);
    merged.max_streak = local.max_streak.max(remote.max_streak);
    merge_json_maps(&mut merged.done, &local.done, true);
    merge_json_maps(&mut merged.missed, &local.missed, false);
    merge_srs(&mut merged.srs, &local.srs, &remote.srs);
    for (key, value) in &local.extra {
        merged.extra.entry(key.clone()).or_insert_with(|| value.clone());
    }
    merged
}

fn merge_json_maps(target: &mut Map<String, Value>, local: &Map<String, Value>, union_arrays: bool) {
    for (key, value) in local {
        if union_arrays {
            if let (Some(a), Some(b)) = (target.get(key).and_then(Value::as_array), value.as_array()) {
                let mut out = a.clone();
                for item in b { if !out.contains(item) { out.push(item.clone()); } }
                target.insert(key.clone(), Value::Array(out));
                continue;
            }
        }
        target.entry(key.clone()).or_insert_with(|| value.clone());
    }
}

fn merge_srs(target: &mut Map<String, Value>, local: &Map<String, Value>, remote: &Map<String, Value>) {
    for source in [remote, local] {
        for (language, records) in source {
            let Some(records) = records.as_object() else { continue };
            let entry = target.entry(language.clone()).or_insert_with(|| Value::Object(Map::new()));
            let Some(out) = entry.as_object_mut() else { continue };
            for (word, record) in records {
                let incoming_last = record.get("last").and_then(Value::as_i64).unwrap_or(0);
                let current_last = out.get(word).and_then(|v| v.get("last")).and_then(Value::as_i64).unwrap_or(-1);
                if incoming_last >= current_last { out.insert(word.clone(), record.clone()); }
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn imports_existing_lq_save_and_keeps_unknown_fields() {
        let p = import_legacy_save(r#"{"lang":"ja","nativeLang":"sl","xp":120,"done":{"ja":["a1"]},"futureFeature":{"x":1}}"#).unwrap();
        assert_eq!(p.lang, "ja");
        assert_eq!(p.xp, 120);
        assert_eq!(p.native_lang, "sl");
        assert!(p.extra.contains_key("futureFeature"));
    }

    #[test]
    fn merges_completed_lessons_and_monotonic_totals() {
        let local = import_legacy_save(r#"{"xp":100,"gems":8,"done":{"ja":["a1","a2"]}}"#).unwrap();
        let remote = import_legacy_save(r#"{"xp":120,"gems":4,"done":{"ja":["a2","a3"]}}"#).unwrap();
        let merged = merge_progress(&local, &remote);
        assert_eq!(merged.xp, 120);
        assert_eq!(merged.gems, 8);
        assert_eq!(merged.done["ja"], serde_json::json!(["a2","a3","a1"]));
    }

    #[test]
    fn defaults_to_existing_language_defaults() {
        let p = Progress::default();
        assert_eq!(p.lang, "es");
        assert_eq!(p.native_lang, "sl");
    }
}
