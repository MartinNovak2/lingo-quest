slint::include_modules!();

#[cfg(target_arch = "wasm32")]
#[wasm_bindgen::prelude::wasm_bindgen(start)]
pub fn wasm_main() {
    let window = MainWindow::new().expect("failed to create Lingo Quest");
    window.run().expect("Lingo Quest window failed");
}

#[cfg(target_os = "android")]
#[unsafe(no_mangle)]
pub fn android_main(app: slint::android::AndroidApp) {
    slint::android::init(app).expect("failed to initialize Android backend");
    let window = MainWindow::new().expect("failed to create Lingo Quest window");
    window.run().expect("Lingo Quest window failed");
}

#[cfg(not(any(target_os = "android", target_arch = "wasm32")))]
pub fn run() -> Result<(), slint::PlatformError> {
    let window = MainWindow::new()?;
    window.run()
}
