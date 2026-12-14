Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$outDir = Join-Path $root 'figuras'
if (!(Test-Path $outDir)) { New-Item -ItemType Directory -Path $outDir | Out-Null }

function C($hex) { [System.Drawing.ColorTranslator]::FromHtml($hex) }
function Fnt($size, $bold = $false, $italic = $false) {
  $st = [System.Drawing.FontStyle]::Regular
  if ($bold -and $italic) { $st = [System.Drawing.FontStyle]::Bold -bor [System.Drawing.FontStyle]::Italic }
  elseif ($bold) { $st = [System.Drawing.FontStyle]::Bold }
  elseif ($italic) { $st = [System.Drawing.FontStyle]::Italic }
  New-Object System.Drawing.Font('Segoe UI', [float]$size, $st)
}
function NewCanvas($w, $h) {
  $bmp = New-Object System.Drawing.Bitmap($w, $h)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::ClearTypeGridFit
  $g.Clear([System.Drawing.Color]::White)
  return @($bmp, $g)
}
function Box($g, $x, $y, $w, $h, $fill, $border, $bw = 3) {
  if ($fill) { $b = New-Object System.Drawing.SolidBrush((C $fill)); $g.FillRectangle($b, [float]$x, [float]$y, [float]$w, [float]$h); $b.Dispose() }
  if ($border) { $p = New-Object System.Drawing.Pen((C $border), [float]$bw); $g.DrawRectangle($p, [float]$x, [float]$y, [float]$w, [float]$h); $p.Dispose() }
}
function Txt($g, $text, $x, $y, $size, $bold, $color, $maxW = 2000, $align = 'Near', $italic = $false) {
  $f = Fnt $size $bold $italic
  $b = New-Object System.Drawing.SolidBrush((C $color))
  $sf = New-Object System.Drawing.StringFormat
  $sf.Alignment = [System.Drawing.StringAlignment]$align
  $rect = New-Object System.Drawing.RectangleF([float]$x, [float]$y, [float]$maxW, [float]2000)
  $g.DrawString($text, $f, $b, $rect, $sf)
  $f.Dispose(); $b.Dispose()
}
function Arrow($g, $x1, $y1, $x2, $y2, $color, $w = 3) {
  $p = New-Object System.Drawing.Pen((C $color), [float]$w)
  $p.CustomEndCap = New-Object System.Drawing.Drawing2D.AdjustableArrowCap(5, 5, $true)
  $g.DrawLine($p, [float]$x1, [float]$y1, [float]$x2, [float]$y2)
  $p.Dispose()
}
function Diamond($g, $cx, $cy, $w, $h, $fill, $border) {
  $pts = @(
    (New-Object System.Drawing.PointF([float]$cx, [float]($cy - $h / 2))),
    (New-Object System.Drawing.PointF([float]($cx + $w / 2), [float]$cy)),
    (New-Object System.Drawing.PointF([float]$cx, [float]($cy + $h / 2))),
    (New-Object System.Drawing.PointF([float]($cx - $w / 2), [float]$cy))
  )
  $b = New-Object System.Drawing.SolidBrush((C $fill))
  $g.FillPolygon($b, [System.Drawing.PointF[]]$pts); $b.Dispose()
  $p = New-Object System.Drawing.Pen((C $border), [float]2)
  $g.DrawPolygon($p, $pts); $p.Dispose()
}
function Clase($g, $x, $y, $w, $h, $nombre, $detalle, $color, $fill, $abstracta = $false) {
  Box $g $x $y $w $h '#FFFFFF' $color 3
  $b = New-Object System.Drawing.SolidBrush((C $color))
  $g.FillRectangle($b, [float]$x, [float]$y, [float]$w, [float]42); $b.Dispose()
  $titulo = $nombre
  if ($abstracta) { $titulo = $nombre + '  (abstracta)' }
  Txt $g $titulo ($x + 10) ($y + 9) 20 $true '#FFFFFF' ($w - 20) 'Center'
  Txt $g $detalle ($x + 12) ($y + 48) 16 $false '#333333' ($w - 24) 'Near'
}
function Save($bmp, $g, $name) {
  $g.Dispose()
  $bmp.Save((Join-Path $outDir $name), [System.Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
  Write-Host "OK $name"
}

$AZUL = '#1F4E79'
$VERDE = '#2E7D32'
$NARANJA = '#C55A11'
$MORADO = '#7030A0'
$GRIS = '#595959'
$F_AZUL = '#DEEBF7'
$F_VERDE = '#E2EFDA'
$F_NARANJA = '#FCE4D6'
$F_MORADO = '#EDE3F5'
$F_GRIS = '#F2F2F2'

# ------------------ FIGURA 1: DIAGRAMA DE CLASES ------------------
$bmp, $g = NewCanvas 1700 1250
Txt $g 'Diagrama de clases de la implementacion POO de AgriMarket' 0 18 32 $true $AZUL 1700 'Center'

Clase $g 680 80 340 145 'Persona' "id`nnombre, email`nclaveHash`nrol() (abstracto)" $AZUL $F_AZUL $true
Clase $g 280 270 340 145 'Consumidor' "carrito: Carrito`nrol() = consumidor" $VERDE $F_VERDE
Clase $g 680 270 340 145 'Productor' "finca, vereda, telefono`nrol() = productor`ndescribir()" $VERDE $F_VERDE
Clase $g 1080 270 340 145 'Producto' "precio, cantidad, unidad`ndisponible()`nactualizar()" $NARANJA $F_NARANJA
Clase $g 280 470 340 145 'Carrito' "items: ItemCarrito[]`ntotal()`nagregar()" $MORADO $F_MORADO
Clase $g 680 470 340 145 'Solicitud' "estado: Pendiente/Aceptada`ntotal()`naceptar() / rechazar()" $MORADO $F_MORADO
Clase $g 1080 470 340 145 'Catalogo' "productos: Producto[]`nlistar(filtros)`nbuscarPorId()" $NARANJA $F_NARANJA
Clase $g 280 670 340 105 'ItemCarrito' "productoId, cantidad`nsubtotal()" $MORADO $F_MORADO
Clase $g 680 670 340 180 'Tienda' "usuarios, solicitudes`nregistrar(), publicar()`nconfirmarSolicitud()`nresponderSolicitud()" $AZUL $F_AZUL
Clase $g 1080 670 340 145 'Repositorio' "cargar()`nguardar(estado)`n(abstracta)" $GRIS $F_GRIS $true
Clase $g 900 930 300 85 'RepositorioArchivo' "JSON en disco" $GRIS $F_GRIS
Clase $g 1240 930 300 85 'RepositorioMemoria' "memoria (pruebas)" $GRIS $F_GRIS

Arrow $g 450 270 770 225 $VERDE 3
Arrow $g 850 270 850 225 $VERDE 3
Arrow $g 1080 340 1020 340 $NARANJA 3
Arrow $g 450 415 450 470 $MORADO 3
Diamond $g 450 470 22 22 $MORADO $MORADO
Arrow $g 450 615 450 670 $MORADO 3
Diamond $g 450 615 22 22 $MORADO $MORADO
Arrow $g 1250 470 1250 415 $NARANJA 3
Diamond $g 1250 470 22 22 $NARANJA $NARANJA
Arrow $g 1020 760 1080 615 $AZUL 3
Arrow $g 850 670 850 615 $AZUL 3
Arrow $g 1020 760 1080 745 $AZUL 3
Arrow $g 1050 930 1200 815 $GRIS 3
Arrow $g 1390 930 1290 815 $GRIS 3

Txt $g 'Herencia / realizacion' 60 1080 18 $true $VERDE 420
Arrow $g 40 1075 120 1075 $VERDE 3
Txt $g 'Composicion' 60 1120 18 $true $MORADO 420
Diamond $g 80 1115 20 20 $MORADO $MORADO
Txt $g 'Dependencia / uso' 60 1160 18 $true $AZUL 420
Arrow $g 40 1155 120 1155 $AZUL 3
Txt $g 'Nota: los metodos se muestran de forma resumida; el codigo completo esta en el anexo y en el repositorio.' 420 1150 16 $false $GRIS 1240

Save $bmp $g 'act5_clases.png'

# ------------------ FIGURA 2: ARQUITECTURA EN CAPAS ------------------
$bmp, $g = NewCanvas 1500 900
Txt $g 'Arquitectura en capas de la implementacion POO' 0 18 32 $true $AZUL 1500 'Center'

function Capa($g, $y, $titulo, $detalle, $color, $fill) {
  Box $g 80 $y 1340 140 '#FFFFFF' $color 3
  $b = New-Object System.Drawing.SolidBrush((C $color))
  $g.FillRectangle($b, [float]80, [float]$y, [float]300, [float]140); $b.Dispose()
  Txt $g $titulo 92 ($y + 52) 24 $true '#FFFFFF' 276 'Near'
  Txt $g $detalle 400 ($y + 24) 18 $false '#333333' 1000
}
Capa $g 90 'Interfaz' "index.js (menu interactivo)`ninterfaz/consola.js (tablas y formato)`ndemo.js (guion automatico)" $AZUL $F_AZUL
Capa $g 270 'Servicio' "Tienda: casos de uso, autenticacion, publicacion,`ncarrito, solicitudes, respuestas y exportacion CSV." $VERDE $F_VERDE
Capa $g 450 'Dominio' "Persona, Consumidor, Productor, Producto, Carrito,`nItemCarrito, Solicitud y Catalogo (reglas del negocio)." $NARANJA $F_NARANJA
Capa $g 630 'Persistencia' "Repositorio (abstracta) -> RepositorioArchivo (JSON)`ny RepositorioMemoria (pruebas y demostracion)." $MORADO $F_MORADO

Arrow $g 750 230 750 270 $GRIS 4
Arrow $g 750 410 750 450 $GRIS 4
Arrow $g 750 590 750 630 $GRIS 4

Txt $g 'Node.js 18+ / ES Modules' 80 800 20 $true $GRIS 600
Txt $g 'Sin dependencias externas: solo modulos nativos (fs, crypto, path, readline).' 80 835 18 $false $GRIS 1340

Save $bmp $g 'act5_arquitectura.png'

