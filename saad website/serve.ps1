$listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Any, 8000)
$listener.Start()
Write-Host "Serving $PWD on http://localhost:8000/"

function Get-MimeType($extension) {
    switch ($extension.ToLowerInvariant()) {
        '.html' { return 'text/html; charset=utf-8' }
        '.css' { return 'text/css; charset=utf-8' }
        '.js' { return 'application/javascript; charset=utf-8' }
        '.json' { return 'application/json; charset=utf-8' }
        '.png' { return 'image/png' }
        '.jpg' { return 'image/jpeg' }
        '.jpeg' { return 'image/jpeg' }
        '.svg' { return 'image/svg+xml' }
        '.ico' { return 'image/x-icon' }
        default { return 'application/octet-stream' }
    }
}

function Resolve-RequestPath($path) {
    $decoded = [System.Uri]::UnescapeDataString($path)
    if ([string]::IsNullOrWhiteSpace($decoded) -or $decoded -eq '/') {
        $decoded = '/index.html'
    }

    $clean = $decoded.TrimStart('/')
    if ($clean -match '^\.\.') {
        return $null
    }

    $fullPath = [System.IO.Path]::GetFullPath((Join-Path (Get-Location) $clean))
    $root = [System.IO.Path]::GetFullPath((Get-Location).Path)

    if (-not $fullPath.StartsWith($root, [System.StringComparison]::OrdinalIgnoreCase)) {
        return $null
    }

    return $fullPath
}

while ($true) {
    try {
        $client = $listener.AcceptTcpClient()
        $stream = $client.GetStream()
        $buffer = New-Object byte[] 4096
        $bytesRead = $stream.Read($buffer, 0, $buffer.Length)
        if ($bytesRead -gt 0) {
            $requestText = [System.Text.Encoding]::ASCII.GetString($buffer, 0, $bytesRead)
            $requestLine = ($requestText -split "`r?`n")[0]
            $parts = $requestLine -split ' '
            if ($parts.Length -ge 2) {
                $method = $parts[0]
                $url = $parts[1]
                $uri = [System.Uri]::new("http://localhost$url")
                $filePath = Resolve-RequestPath $uri.AbsolutePath
                $responseBody = [System.Text.Encoding]::UTF8.GetBytes('Not Found')
                $statusCode = 404
                $contentType = 'text/plain; charset=utf-8'

                if ($method -eq 'GET' -or $method -eq 'HEAD') {
                    if ($filePath -and (Test-Path $filePath -PathType Leaf)) {
                        $responseBody = [System.IO.File]::ReadAllBytes($filePath)
                        $statusCode = 200
                        $contentType = Get-MimeType ([System.IO.Path]::GetExtension($filePath))
                    }
                    elseif (-not $filePath) {
                        $responseBody = [System.Text.Encoding]::UTF8.GetBytes('Forbidden')
                        $statusCode = 403
                    }
                }

                $reason = switch ($statusCode) {
                    200 { 'OK' }
                    403 { 'Forbidden' }
                    default { 'Not Found' }
                }
                $headers = @(
                    "HTTP/1.1 $statusCode $reason",
                    "Content-Type: $contentType",
                    "Content-Length: $($responseBody.Length)",
                    "Connection: close",
                    ""
                )
                $headerBytes = [System.Text.Encoding]::ASCII.GetBytes(($headers -join "`r`n"))
                $stream.Write($headerBytes, 0, $headerBytes.Length)
                if ($method -ne 'HEAD') {
                    $stream.Write($responseBody, 0, $responseBody.Length)
                }
            }
        }

        $client.Close()
    }
    catch {
        Write-Host $_.Exception.Message
    }
}
