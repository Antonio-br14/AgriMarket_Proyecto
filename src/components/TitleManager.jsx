import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const TITULOS = {
  '/': 'Inicio | AgriMarket',
  '/login': 'Ingresar | AgriMarket',
  '/registro': 'Crear cuenta | AgriMarket',
  '/catalogo': 'Catálogo | AgriMarket',
  '/solicitud': 'Solicitud de compra | AgriMarket',
  '/exito': 'Solicitud confirmada | AgriMarket',
  '/panel': 'Mi panel | AgriMarket',
  '/publicar': 'Publicar producto | AgriMarket',
  '/historial': 'Mis pedidos | AgriMarket',
  '/precios': 'Precios de referencia | AgriMarket',
  '/favoritos': 'Favoritos | AgriMarket',
}

export function tituloPara(pathname) {
  if (TITULOS[pathname]) return TITULOS[pathname]
  if (pathname.startsWith('/producto/')) return 'Detalle del producto | AgriMarket'
  if (pathname.startsWith('/editar/')) return 'Editar producto | AgriMarket'
  return 'AgriMarket'
}

export default function TitleManager() {
  const { pathname } = useLocation()

  useEffect(() => {
    document.title = tituloPara(pathname)
  }, [pathname])

  return null
}
