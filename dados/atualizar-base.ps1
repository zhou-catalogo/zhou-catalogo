# ZHOU - converte a base de dados (.md) no arquivo que o site le (dados/base.js).
# Uso: dois cliques em "ATUALIZAR BASE DE DADOS.bat" (na pasta do site).
$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$md = [IO.Path]::GetFullPath((Join-Path $here '..\..\BASE DE DADOS PRODUTOS\base de dados de produtos.md'))
if (-not (Test-Path -LiteralPath $md)) { Write-Host "Nao encontrei a base em: $md" -ForegroundColor Red; exit 1 }
$txt = [IO.File]::ReadAllText($md, [Text.Encoding]::UTF8)
$sb = New-Object Text.StringBuilder ($txt.Length + 1024)
[void]$sb.Append('window.ZHOU_MD="')
foreach ($ch in $txt.ToCharArray()) {
  switch ($ch) {
    '"'  { [void]$sb.Append('\"') }
    '\'  { [void]$sb.Append('\\') }
    "`n" { [void]$sb.Append('\n') }
    "`r" { }
    "`t" { [void]$sb.Append('\t') }
    default {
      $c = [int]$ch
      if ($c -lt 32 -or $c -eq 0x2028 -or $c -eq 0x2029) { [void]$sb.AppendFormat('\u{0:x4}', $c) } else { [void]$sb.Append($ch) }
    }
  }
}
[void]$sb.Append('";')
$out = Join-Path $here 'base.js'
[IO.File]::WriteAllText($out, $sb.ToString(), (New-Object Text.UTF8Encoding $false))
$n = ([regex]::Matches($txt, '(?m)^\| ')).Count
Write-Host "Base atualizada: $out" -ForegroundColor Green
Write-Host "Linhas de tabela lidas: $n. Abra (ou recarregue) o index.html."
