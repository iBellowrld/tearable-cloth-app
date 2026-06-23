$ErrorActionPreference = 'Stop'

$projectRoot = Split-Path -Parent $PSScriptRoot
$androidStudioJbr = 'C:\Program Files\Android\Android Studio\jbr'
$androidSdk = Join-Path $env:LOCALAPPDATA 'Android\Sdk'

if (-not $env:JAVA_HOME -and (Test-Path (Join-Path $androidStudioJbr 'bin\java.exe'))) {
  $env:JAVA_HOME = $androidStudioJbr
}

if (-not $env:JAVA_HOME -or -not (Test-Path (Join-Path $env:JAVA_HOME 'bin\java.exe'))) {
  throw "Java was not found. Install Android Studio or set JAVA_HOME to its bundled JBR, for example: $androidStudioJbr"
}

$env:Path = "$env:JAVA_HOME\bin;$env:Path"

if (-not $env:ANDROID_HOME -and (Test-Path (Join-Path $androidSdk 'platform-tools\adb.exe'))) {
  $env:ANDROID_HOME = $androidSdk
}

if (-not $env:ANDROID_SDK_ROOT -and $env:ANDROID_HOME) {
  $env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
}

Push-Location $projectRoot
try {
  npx cap sync android
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

  Push-Location 'android'
  try {
    & .\gradlew.bat installDebug
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
  }
  finally {
    Pop-Location
  }
}
finally {
  Pop-Location
}