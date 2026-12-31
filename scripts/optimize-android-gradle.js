// Enable R8 code shrinking and Android resource shrinking for the installable debug APK.
const fs = require('fs');
const path = require('path');

const gradlePath = path.join(__dirname, '..', 'android', 'app', 'build.gradle');
if (!fs.existsSync(gradlePath)) {
  throw new Error('Android app/build.gradle was not generated. Run npx cap add android first.');
}

let gradle = fs.readFileSync(gradlePath, 'utf8');
if (!/buildTypes\\s*\\{/.test(gradle)) {
  throw new Error('Could not find the Android buildTypes block; refusing to guess where to apply shrinking.');
}

const debugBlock = /debug\\s*\\{[^}]*\\}/s;
const optimizedDebug = `debug {
            debuggable true
            minifyEnabled true
            shrinkResources true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }`;

if (debugBlock.test(gradle)) {
  gradle = gradle.replace(debugBlock, optimizedDebug);
} else {
  gradle = gradle.replace(/buildTypes\\s*\\{/, match => match + '\\n        ' + optimizedDebug + '\\n');
}

if (!/minifyEnabled\\s+true/.test(gradle) || !/shrinkResources\\s+true/.test(gradle)) {
  throw new Error('Android shrinking settings were not applied.');
}

fs.writeFileSync(gradlePath, gradle);
console.log('Enabled R8 minification and unused Android resource shrinking for debug APK.');
