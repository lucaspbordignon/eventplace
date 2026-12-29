import { useState } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { CalendarDays, ChevronDown, MapPin, Search, SlidersHorizontal, X } from 'lucide-react-native'
import Svg, { Path } from 'react-native-svg'

import { colors as c, doodles, fonts } from '@eventplace/brand'
import {
  categories, cities, dateOptions, discover, filterCount, matchingDates, periodLabel, resetPreferences, timeOptions, type Filters
} from '@eventplace/core'
import { useEventplace } from '@eventplace/core/client'

import { CategoryIcon } from '@/ui/brand'
import { Button, Chip, Choice, IconButton, Rail, TextAction, Toggle } from '@/ui/controls'
import { Sheet } from '@/ui/frame'
import { ui } from '@/ui/theme'

interface Props { filters: Filters; change: (change: Partial<Filters>) => void }

function SelectCity({ filters, change }: Props) {
  const [open, setOpen] = useState(false)
  return (
    <View style={ui.line}>
      <Text style={ui.h2}>Explore</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={`Choose city, ${filters.city}`} style={styles.city} onPress={() => setOpen(true)}>
        <View>
          <Text style={ui.h2}>{filters.city}</Text>
          <Svg style={styles.underline} width="100%" height={11} viewBox="0 0 106 14" preserveAspectRatio="none" aria-hidden>
            <Path d={doodles.underline} fill={c.poppy} />
          </Svg>
        </View>
        <ChevronDown size={22} color={c.ink} strokeWidth={2.5} />
      </Pressable>
      {open && (
        <Sheet title="Explore a city" close={() => setOpen(false)}>
          {cities.map(city => (
            <Choice key={city} label={city} selected={filters.city === city} onPress={() => { change({ city }); setOpen(false) }}>
              <MapPin size={18} color={c.ink} />
            </Choice>
          ))}
        </Sheet>
      )}
    </View>
  )
}

function FilterSheet({ filters, change, close }: Props & { close: () => void }) {
  const { session } = useEventplace()
  const [draft, set] = useState(filters)
  const count = discover(session, draft).length
  return (
    <Sheet title="Filters" close={close}>
      <Text style={ui.bold}>Time of day</Text>
      <View style={ui.wrap}>
        {timeOptions.map(hour => (
          <Chip key={hour} label={hour} selected={hour === draft.hour} onPress={() => set({ ...draft, hour })} />
        ))}
      </View>
      <Toggle label="Free events only" checked={draft.free} change={free => set({ ...draft, free })} />
      <Toggle label="Easy to join solo" checked={draft.solo} change={solo => set({ ...draft, solo })} />
      <Toggle label="Spots available" checked={draft.available} change={available => set({ ...draft, available })} />
      <View style={ui.spread}>
        <TextAction label="Reset filters" onPress={() => set(resetPreferences(draft))} />
        <Button label={`Show ${count} ${count === 1 ? 'event' : 'events'}`} onPress={() => { change(draft); close() }} />
      </View>
    </Sheet>
  )
}

function DateChoices({ filters, change }: Props) {
  const { session } = useEventplace()
  const dates = matchingDates(session, filters)
  if (!dates.length) return null

  return (
    <View style={ui.column}>
      <Text style={ui.h3}>Dates with matches</Text>
      <View style={ui.wrap}>
        {dates.map(({ day, label, selected }) => (
          <Chip key={day} label={label} selected={selected} onPress={() => change({ period: { day } })} />
        ))}
      </View>
    </View>
  )
}

function DateFilter({ filters, change }: Props) {
  const [visible, show] = useState(false)
  const label = periodLabel(filters.period)
  function apply(next: Partial<Filters>) {
    change(next)
    show(false)
  }

  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel={label} style={styles.date} onPress={() => show(true)}>
        <CalendarDays size={16} color={c.ink} />
        <Text style={ui.label}>{label}</Text>
      </Pressable>
      {visible && (
        <Sheet title="When are you free?" close={() => show(false)}>
          <View>
            {dateOptions.map(period => (
              <Choice key={period} label={period} selected={filters.period === period} onPress={() => apply({ period })} />
            ))}
          </View>
          <DateChoices filters={filters} change={apply} />
        </Sheet>
      )}
    </>
  )
}

export function BrowseControls(props: Props) {
  const [open, show] = useState(false)
  const { filters, change } = props
  return (
    <View style={ui.column}>
      <View style={ui.spread}>
        <SelectCity {...props} />
        <IconButton label="Filters" onPress={() => show(true)}>
          <SlidersHorizontal color={c.ink} size={19} />
          {filterCount(filters) > 0 && <View style={styles.indicator} />}
        </IconButton>
      </View>
      <View style={ui.line}>
        <View style={styles.search}>
          <Search size={17} color={c.slate} />
          <TextInput placeholder="Events or hosts" accessibilityLabel="Search events or hosts" placeholderTextColor={c.slate}
            returnKeyType="search" style={styles.input} value={filters.query} onChangeText={query => change({ query })} />
          {Boolean(filters.query) && (
            <Pressable accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={10} onPress={() => change({ query: '' })}>
              <X size={17} color={c.ink} />
            </Pressable>
          )}
        </View>
        <DateFilter {...props} />
      </View>
      <Rail>
        {(['All', ...categories] as const).map(category => (
          <Chip key={category} label={category === 'All' ? 'For you' : category} selected={category === filters.category}
            onPress={() => change({ category })}>
            <CategoryIcon name={category} />
          </Chip>
        ))}
      </Rail>
      {open && <FilterSheet {...props} close={() => show(false)} />}
    </View>
  )
}

const outline = { ...ui.line, borderRadius: 30, borderColor: c.line, borderWidth: 1, backgroundColor: c.white, paddingHorizontal: 14 }
const styles = StyleSheet.create({
  city: { ...ui.line, minHeight: 44, gap: 2 },
  underline: { position: 'absolute', bottom: -6, left: 0 },
  search: { ...outline, flex: 1 },
  date: { ...outline, minHeight: 46 },
  input: { flex: 1, minWidth: 0, fontFamily: fonts.medium, minHeight: 44, padding: 0, color: c.ink, fontSize: 14 },
  indicator: { height: 8, width: 8, backgroundColor: c.poppy, position: 'absolute', top: 6, right: 6, borderRadius: 4 }
})
