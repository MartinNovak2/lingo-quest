const fs = require('fs');
const path = require('path');

const manifestPath = path.join(__dirname, '..', 'android', 'app', 'src', 'main', 'AndroidManifest.xml');
if (!fs.existsSync(manifestPath)) {
  throw new Error('AndroidManifest.xml was not generated. Run this after npx cap add android.');
}
let xml = fs.readFileSync(manifestPath, 'utf8');
if (xml.includes('android:scheme="com.example.lingoquest"') && xml.includes('android:host="login-callback"')) {
  console.log('Lingo Quest sign-in deep link is already registered.');
  process.exit(0);
}
const activity = /<activity\\b[^>]*android:name="[^"]*MainActivity"[^>]*>[\\s\\S]*?<\\/activity>/;
if (!activity.test(xml)) {
  throw new Error('Could not find the Capacitor MainActivity in AndroidManifest.xml.');
}
xml = xml.replace(activity, match => match.replace('</activity>', `    <intent-filter>
        <action android:name="android.intent.action.VIEW" />
        <category android:name="android.intent.category.DEFAULT" />
        <category android:name="android.intent.category.BROWSABLE" />
        <data android:scheme="com.example.lingoquest" android:host="login-callback" />
      </intent-filter>
    </activity>`));
fs.writeFileSync(manifestPath, xml);
console.log('Registered com.example.lingoquest://login-callback for Android OAuth return.');
