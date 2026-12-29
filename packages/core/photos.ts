export const photos = {
  sunset: '1524368535928-5b5e00ddc76b', surf: '1502680390469-be75c86b636f',
  terrace: '1559339352-11d035aa65de', clay: '1554068865-24cecd4e34b8',
  dinner: '1528605248644-14dd04022da1', indie: '1516450360452-9312f5e86fc7',
  tennis: '1542144582-1ba00456b5e3', pottery: '1578749556568-bc2c40e68b61',
  coffee: '1495474472287-4d71bcdd2085', neon: '1504704911898-68304a7d2807',
  yoga: '1544367567-0f2fcb009e0b', market: '1542838132-92c53300491e',
  party: '1501281668745-f7f57925c3b4', jazz: '1511192336575-5a79af67a629',
  paint: '1460661419201-fd4cecdf8a8b', dance: '1504609813442-a8924e83f76e',
  dumplings: '1534422298391-e4f8c172dddb', picnic: '1478145046317-39f10e56b5e9',
  crowd: '1501386761578-eac5c94b800a', cheers: '1527529482837-4698179dc6ce',
  ride: '1589118949245-7d38baf380d6', cinema: '1489599849927-2ee91cede3ba',
  play: '1622279457486-62dcc4a431d6', porto: '1513735492246-483525079686',
  swim: '1506126613408-eca07ce68773', balloons: '1530103862676-de8c9debad1d'
}

export const portraits = {
  maya: '1494790108377-be9c29b29330', leo: '1527980965255-d3b416303d12',
  nia: '1531123897727-8f129e1688ce', rosa: '1508214751196-bcfd4ca60f91',
  theo: '1531384441138-2736e62e0919', ines: '1534751516642-a1af1ef26a56',
  alex: '1535713875002-d1d0cf377fde', eva: '1534528741775-53994a69daeb'
}

export type Cover = keyof typeof photos
export type Portrait = keyof typeof portraits
export const covers = Object.keys(photos) as Cover[]
export const photo = (name: Cover | Portrait, small = false) =>
  `/photos/${name}${small && name in photos ? '-sm' : ''}.jpg`
