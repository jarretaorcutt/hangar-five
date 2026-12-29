# Shows Hangar Five on this computer only. Nothing is installed, and nobody else on the network can reach it.
param([int]$Port = 8765, [switch]$Quiet)
$root = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\site')) + '\'
$types = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.mjs'='text/javascript; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.json'='application/json'; '.webmanifest'='application/manifest+json'; '.svg'='image/svg+xml'; '.png'='image/png'; '.jpg'='image/jpeg'; '.webp'='image/webp'; '.avif'='image/avif'; '.woff2'='font/woff2'; '.mp4'='video/mp4'; '.vtt'='text/vtt'; '.xml'='application/xml'; '.txt'='text/plain; charset=utf-8' }
$web = $null
foreach ($p in $Port..($Port + 9)) { try { $web = New-Object Net.HttpListener; $web.Prefixes.Add("http://localhost:$p/"); $web.Start(); $Port = $p; break } catch { $web = $null } }
if (-not $web) { Write-Host 'Could not start. Close other copies of Hangar Five and try again.'; if (-not $Quiet) { Start-Sleep 8 }; exit 1 }
Write-Host ''; Write-Host "  Hangar Five is open at http://localhost:$Port/"; Write-Host '  Keep this window open. Close it when you are done.'; Write-Host ''
if (-not $Quiet) { Start-Process "http://localhost:$Port/" }
while ($web.IsListening) {
  try {
    $c = $web.GetContext(); $r = $c.Response
    $ask = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath).TrimStart('/').Replace('/', '\'); if ($ask -eq '' -or $ask.EndsWith('\')) { $ask += 'index.html' }
    $file = [IO.Path]::GetFullPath([IO.Path]::Combine($root, $ask))
    if ($file.StartsWith($root, [StringComparison]::OrdinalIgnoreCase) -and [IO.File]::Exists($file)) {
      $b = [IO.File]::ReadAllBytes($file); $t = $types[[IO.Path]::GetExtension($file).ToLower()]; if (-not $t) { $t = 'application/octet-stream' }; $r.ContentType = $t; $r.Headers.Add('Cache-Control', 'no-cache'); $r.Headers.Add('X-Content-Type-Options', 'nosniff')
      $from = 0; $to = $b.Length - 1; $h = $c.Request.Headers['Range']; if ($h -match '^bytes=(\d+)-(\d*)$' -and [long]$Matches[1] -le $to) { $from = [int]$Matches[1]; if ($Matches[2]) { $to = [Math]::Min($to, [int]$Matches[2]) }; $r.StatusCode = 206; $r.Headers.Add('Content-Range', "bytes $from-$to/$($b.Length)") }
      $r.ContentLength64 = $to - $from + 1; if ($c.Request.HttpMethod -ne 'HEAD') { $r.OutputStream.Write($b, $from, $to - $from + 1) }
    } else { $r.StatusCode = 404 }
    $r.Close()
  } catch { try { $c.Response.Abort() } catch { } }
}
