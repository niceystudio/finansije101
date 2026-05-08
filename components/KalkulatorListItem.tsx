'use client'

import { EditorialPanelLink } from './EditorialPanelLink'

interface Props {
  naslov: string
  opis: string
  href: string
}

export function KalkulatorListItem({ naslov, opis, href }: Props) {
  return <EditorialPanelLink href={href} title={naslov} description={opis} />
}
