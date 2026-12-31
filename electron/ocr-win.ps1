# Offline Windows screen-region capture and Chinese OCR using built-in Windows.Media.Ocr.
# Exits with code 0 and empty output when cancelled with Esc; prints recognized Chinese lines to stdout.
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Runtime.WindowsRuntime

$null = [Windows.Media.Ocr.OcrEngine, Windows.Foundation, ContentType = WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapDecoder, Windows.Foundation, ContentType = WindowsRuntime]
$null = [Windows.Storage.StorageFile, Windows.Foundation, ContentType = WindowsRuntime]
$null = [Windows.Globalization.Language, Windows.Foundation, ContentType = WindowsRuntime]

function Await-Task($WinRtTask, $ResultType) {
  $asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
    $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
  })[0].MakeGenericMethod($ResultType)
  $task = $asTask.Invoke($null, @($WinRtTask))
  $task.Wait()
  return $task.Result
}

# Pick Chinese OCR engine first so we can fail fast if no Chinese language pack is installed.
$engine = $null
foreach ($tag in @('zh-Hans-CN', 'zh-Hans', 'zh-Hant-TW', 'zh-Hant-HK', 'zh-Hant')) {
  $lang = [Windows.Globalization.Language]::new($tag)
  if ([Windows.Media.Ocr.OcrEngine]::IsLanguageSupported($lang)) {
    $engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage($lang)
    if ($engine) { break }
  }
}
if (-not $engine) {
  $engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
}
if (-not $engine) {
  [Console]::Error.WriteLine('NO_OCR_ENGINE')
  exit 2
}

# Full virtual-screen transparent selection overlay.
$bounds = [System.Windows.Forms.SystemInformation]::VirtualScreen
$form = New-Object System.Windows.Forms.Form
$form.FormBorderStyle = 'None'
$form.StartPosition = 'Manual'
$form.Bounds = $bounds
$form.TopMost = $true
$form.Opacity = 0.25
$form.BackColor = [System.Drawing.Color]::Black
$form.Cursor = [System.Windows.Forms.Cursors]::Cross
$form.KeyPreview = $true

$script:start = $null
$script:rect = [System.Drawing.Rectangle]::Empty
$script:cancelled = $false

$form.Add_KeyDown({
  if ($_.KeyCode -eq 'Escape') {
    $script:cancelled = $true
    $form.Close()
  }
})
$form.Add_MouseDown({
  $script:start = $_.Location
  $script:rect = [System.Drawing.Rectangle]::Empty
})
$form.Add_MouseMove({
  if ($script:start) {
    $x = [Math]::Min($script:start.X, $_.X)
    $y = [Math]::Min($script:start.Y, $_.Y)
    $w = [Math]::Abs($_.X - $script:start.X)
    $h = [Math]::Abs($_.Y - $script:start.Y)
    $script:rect = New-Object System.Drawing.Rectangle($x, $y, $w, $h)
    $form.Invalidate()
  }
})
$form.Add_MouseUp({
  $form.Close()
})
$form.Add_Paint({
  if ($script:rect.Width -gt 0 -and $script:rect.Height -gt 0) {
    $pen = New-Object System.Drawing.Pen([System.Drawing.Color]::DeepSkyBlue, 2)
    $_.Graphics.DrawRectangle($pen, $script:rect)
    $pen.Dispose()
  }
})

[void]$form.ShowDialog()
if ($script:cancelled -or $script:rect.Width -lt 8 -or $script:rect.Height -lt 8) {
  exit 0
}

$tmp = Join-Path ([System.IO.Path]::GetTempPath()) ("hai-ocr-" + $PID + ".png")
try {
  $bmp = New-Object System.Drawing.Bitmap($script:rect.Width, $script:rect.Height)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.CopyFromScreen($bounds.X + $script:rect.X, $bounds.Y + $script:rect.Y, 0, 0, $bmp.Size)
  $bmp.Save($tmp, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose()
  $bmp.Dispose()

  $file = Await-Task ([Windows.Storage.StorageFile]::GetFileFromPathAsync($tmp)) ([Windows.Storage.StorageFile])
  $stream = Await-Task ($file.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
  $decoder = Await-Task ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
  $softBmp = Await-Task ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
  $result = Await-Task ($engine.RecognizeAsync($softBmp)) ([Windows.Media.Ocr.OcrResult])
  [Console]::OutputEncoding = [System.Text.Encoding]::UTF8
  foreach ($line in $result.Lines) {
    Write-Output $line.Text
  }
} finally {
  if (Test-Path $tmp) { Remove-Item $tmp -Force -ErrorAction SilentlyContinue }
}
