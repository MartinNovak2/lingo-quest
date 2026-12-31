slint::include_modules!();

use std::cell::Cell;
use std::rc::Rc;

#[cfg(target_arch = "wasm32")]
use wasm_bindgen::prelude::*;

pub fn build_window() -> Result<MainWindow, slint::PlatformError> {
    let window = MainWindow::new()?;
    let xp = Rc::new(Cell::new(0_u64));
    let completed = Rc::new(Cell::new(0_u32));
    let answered = Rc::new(Cell::new(false));

    {
        let window_weak = window.as_weak();
        let answered = answered.clone();
        window.on_open_lesson(move || {
            answered.set(false);
            if let Some(ui) = window_weak.upgrade() {
                ui.set_page("lesson".into());
                ui.set_feedback("Pick the translation of こんにちは.".into());
                ui.set_lesson_status("Lesson 1 · Greetings".into());
            }
        });
    }
    {
        let window_weak = window.as_weak();
        let xp_state = xp.clone();
        let completed_state = completed.clone();
        let answered_state = answered.clone();
        window.on_choose_answer(move |choice| {
            if answered_state.get() { return; }
            if let Some(ui) = window_weak.upgrade() {
                if choice == 1 {
                    answered_state.set(true);
                    xp_state.set(xp_state.get() + 10);
                    completed_state.set(completed_state.get() + 1);
                    ui.set_xp_label(format!("{} XP", xp_state.get()).into());
                    ui.set_completed_label(format!("{} lessons completed", completed_state.get()).into());
                    ui.set_feedback("Correct! こんにちは (konnichiwa) means hello. +10 XP".into());
                    ui.set_question("おはよう means…".into());
                    ui.set_answer_a("Good morning".into());
                    ui.set_answer_b("Good night".into());
                    ui.set_answer_c("Goodbye".into());
                } else {
                    ui.set_feedback("Not quite. Try again — こんにちは means hello.".into());
                }
            }
        });
    }
    {
        let window_weak = window.as_weak();
        window.on_go_to(move |page| {
            if let Some(ui) = window_weak.upgrade() {
                ui.set_page(page);
            }
        });
    }
    Ok(window)
}

#[cfg(target_arch = "wasm32")]
#[wasm_bindgen(start)]
pub fn wasm_main() {
    let window = build_window().expect("failed to create Lingo Quest");
    window.run().expect("Lingo Quest window failed");
}

#[cfg(target_os = "android")]
#[unsafe(no_mangle)]
pub fn android_main(app: slint::android::AndroidApp) {
    slint::android::init(app).expect("failed to initialize Android backend");
    let window = build_window().expect("failed to create Lingo Quest window");
    window.run().expect("Lingo Quest window failed");
}

#[cfg(not(any(target_os = "android", target_arch = "wasm32")))]
pub fn run() -> Result<(), slint::PlatformError> {
    build_window()?.run()
}
