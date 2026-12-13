$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$html = Join-Path $root 'Actividad5_Implementacion_AgriMarket.html'
$docx = Join-Path $root 'Actividad5_Implementacion_AgriMarket.docx'
$pdf  = Join-Path $root 'Actividad5_Implementacion_AgriMarket.pdf'

if (!(Test-Path $html)) { throw "No existe el HTML: $html" }

$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0
$word.Options.CheckSpellingAsYouType = $false
$word.Options.CheckGrammarAsYouType = $false

try {
  $doc = $word.Documents.Open($html, $false, $false)
  $doc.ActiveWindow.View.Type = 3

  $ps = $doc.PageSetup
  $ps.PaperSize = 2
  $ps.TopMargin    = $word.CentimetersToPoints(2.54)
  $ps.BottomMargin = $word.CentimetersToPoints(2.54)
  $ps.LeftMargin   = $word.CentimetersToPoints(2.54)
  $ps.RightMargin  = $word.CentimetersToPoints(2.54)

  $normal = $doc.Styles.Item(-1)
  $normal.Font.Name = 'Times New Roman'
  $normal.Font.Size = 12
  $normal.Font.Color = 0
  $normal.ParagraphFormat.SpaceBefore = 0
  $normal.ParagraphFormat.SpaceAfter = 0
  $normal.ParagraphFormat.LineSpacingRule = 2
  $normal.ParagraphFormat.Alignment = 3

  foreach ($n in @(-2,-3,-4)) {
    $h = $doc.Styles.Item($n)
    $h.Font.Name = 'Times New Roman'
    $h.Font.Size = 12
    $h.Font.Bold = $true
    $h.Font.Color = 0
    $h.ParagraphFormat.SpaceBefore = 12
    $h.ParagraphFormat.SpaceAfter = 0
    $h.ParagraphFormat.LineSpacingRule = 2
    $h.ParagraphFormat.KeepWithNext = $true
  }
  $doc.Styles.Item(-2).ParagraphFormat.Alignment = 1
  $doc.Styles.Item(-3).ParagraphFormat.Alignment = 0
  $doc.Styles.Item(-4).Font.Italic = $true

  # Formato de los bloques de codigo y de la salida de consola
  $codigo = 0
  foreach ($p in $doc.Paragraphs) {
    $nombre = $p.Style.NameLocal
    $texto = $p.Range.Text
    $esCodigo = ($nombre -match 'Preformatted|Preformateado|HTML Pre') -or
                ($p.Range.Font.Name -match 'Consolas') -or
                ($texto -match '^poo/') -or
                ($texto -match '^\s*(\||\+---)')
    if ($esCodigo) {
      $codigo++
      $p.Range.Font.Name = 'Consolas'
      $p.Range.Font.Size = 8
      $p.Range.Font.Color = 0
      $p.Format.SpaceBefore = 0
      $p.Format.SpaceAfter = 0
      $p.Format.LineSpacingRule = 0
      $p.Format.Alignment = 0
      $p.Format.FirstLineIndent = 0
      $p.Format.LeftIndent = 0
    }
  }
  Write-Host ("Parrafos de codigo ajustados: " + $codigo)

  $nTab = $doc.Tables.Count
  for ($i = 1; $i -le $nTab; $i++) {
    $t = $doc.Tables.Item($i)
    $t.Range.Font.Name = 'Times New Roman'
    $t.Range.Font.Size = 9
    $t.Range.ParagraphFormat.LineSpacingRule = 0
    $t.Range.ParagraphFormat.SpaceBefore = 0
    $t.Range.ParagraphFormat.SpaceAfter = 0
    $t.Range.ParagraphFormat.Alignment = 0
    $t.Borders.Enable = $true
    $t.Rows.AllowBreakAcrossPages = $false
  }

  foreach ($shp in $doc.InlineShapes) {
    try {
      $lf = $shp.LinkFormat
      if ($lf -ne $null) { $lf.SavePictureWithDocument = $true }
    } catch { }
  }
  $idx = 0
  foreach ($shp in $doc.InlineShapes) {
    $idx++
    try { $shp.LockAspectRatio = 0 } catch { }
    if ($shp.Width -gt 0) {
      $ratio = [double]455 / $shp.Width
      $shp.Height = [math]::Round($shp.Height * $ratio, 1)
      $shp.Width = 455
    }
  }
  Write-Host ("Imagenes ajustadas: " + $idx)

  $sec = $doc.Sections.Item(1)
  $hdr = $sec.Headers.Item(1)
  $hr = $hdr.Range
  $hr.Text = ''
  $hr.ParagraphFormat.Alignment = 2
  $hr.Font.Name = 'Times New Roman'
  $hr.Font.Size = 12
  [void]$hr.Fields.Add($hr, 33)

  if (Test-Path $docx) { Remove-Item $docx -Force }
  if (Test-Path $pdf)  { Remove-Item $pdf -Force }
  [string]$docxPath = $docx
  [string]$pdfPath  = $pdf
  $doc.SaveAs2($docxPath, 16)
  $doc.ExportAsFixedFormat($pdfPath, 17)
  $paginas = $doc.ComputeStatistics(2)
  $palabras = $doc.ComputeStatistics(0)
  $doc.Close($false)
  Write-Host ("OK DOCX: " + $docx)
  Write-Host ("OK PDF : " + $pdf)
  Write-Host ("Paginas: " + $paginas)
  Write-Host ("Palabras: " + $palabras)
}
finally {
  $word.Quit()
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null
}
Write-Host 'DONE'
