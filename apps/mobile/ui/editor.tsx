import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { router } from 'expo-router'
import { Check, Globe2, ImagePlus, LockKeyhole } from 'lucide-react-native'

import { colors as c } from '@eventplace/brand'
import { categories, cities, covers, displayDate, toggleItem } from '@eventplace/core'
import { useEditor, useEventplace, type EditOptions } from '@eventplace/core/client'

import { Avatar, CategoryIcon, Photo } from '@/ui/brand'
import { Button, Chip, Choice, Field, Rail, Toggle } from '@/ui/controls'
import { back, Page, Sheet, Toolbar } from '@/ui/frame'
import { ListAudience } from '@/ui/guest-list'
import { Start } from '@/ui/start'
import { ui } from '@/ui/theme'

type Editor = ReturnType<typeof useEditor>
interface Props { editor: Editor }

function CoverPicker({ editor }: Props) {
  const [open, show] = useState(false)
  const { event, patch } = editor

  return (
    <View>
      <Photo name={event.cover} />
      <View style={styles.coverChip}>
        <Button small label="Change cover" tone="outline" icon={ImagePlus} onPress={() => show(true)} />
      </View>
      {open && (
        <Sheet title="Pick a cover" close={() => show(false)}>
          <View style={styles.grid}>
            {covers.map(cover => (
              <Pressable key={cover} style={styles.tile} accessibilityRole="button" accessibilityLabel={`Use ${cover} cover`}
                accessibilityState={{ selected: event.cover === cover }} onPress={() => { patch({ cover }); show(false) }}>
                <Photo name={cover} small style={StyleSheet.absoluteFill} />
                {event.cover === cover && <View style={styles.check}><Check size={18} color={c.ink} /></View>}
              </Pressable>
            ))}
          </View>
        </Sheet>
      )}
    </View>
  )
}

function Details({ editor }: Props) {
  const { event, patch } = editor
  return (
    <View style={ui.column}>
      <Field label="Event name" value={event.title} maxLength={70} onChangeText={title => patch({ title })}
        placeholder="Give your plan a name" />
      <Text style={ui.label}>Category</Text>
      <Rail>
        {categories.map(category => (
          <Chip label={category} key={category} selected={category === event.category} onPress={() => patch({ category })}>
            <CategoryIcon name={category} />
          </Chip>
        ))}
      </Rail>
      <Field label="About this event" multiline value={event.description} maxLength={1400}
        placeholder="What’s happening? What should people bring?" onChangeText={description => patch({ description })} />
    </View>
  )
}

function Schedule({ editor, creating }: Props & { creating: boolean }) {
  const { event, patch, repeat, dates } = editor
  return (
    <View style={ui.column}>
      <Text style={ui.h3}>When and where</Text>
      <Start key={editor.revision} start={event.start} change={start => patch({ start })} />
      <Field label="Duration (minutes)" keyboardType="number-pad" value={String(event.duration || '')} maxLength={4}
        onChangeText={value => patch({ duration: Number(value) })} />
      {creating && (
        <View style={ui.stack}>
          <Text style={ui.label}>Repeat weekly</Text>
          <View style={ui.wrap}>
            {[1, 2, 3, 4].map(count => (
              <Chip key={count} label={count === 1 ? 'Once' : `${count} dates`} selected={dates === count} onPress={() => repeat(count)} />
            ))}
          </View>
          {dates > 1 && <Text style={ui.hint}>Each date has its own guest list and settings.</Text>}
        </View>
      )}
      <Text style={ui.label}>City</Text>
      <View style={ui.wrap}>
        {cities.map(city => <Chip key={city} label={city} selected={event.city === city} onPress={() => patch({ city })} />)}
      </View>
      <Field label="Venue" value={event.venue} maxLength={100} onChangeText={venue => patch({ venue })} placeholder="Place or meeting point" />
    </View>
  )
}

function Audience({ editor, editing }: Props & { editing: boolean }) {
  const { event, setPrivacy, invite, guests, people, audienceLocked } = editor
  const personal = event.privacy === 'private'
  return (
    <View style={ui.column}>
      <Text style={ui.h3}>Who’s invited?</Text>
      <View style={ui.wrap}>
        <Chip label="Everyone" selected={!personal} disabled={audienceLocked && personal} onPress={() => setPrivacy('public')}>
          <Globe2 size={17} color={personal ? c.ink : c.white} />
        </Chip>
        <Chip label="Invite only" selected={personal} disabled={audienceLocked && !personal} onPress={() => setPrivacy('private')}>
          <LockKeyhole size={17} color={personal ? c.white : c.ink} />
        </Chip>
      </View>
      <Text style={ui.hint}>
        {personal ? 'Invited guests request a place. Approve them before they see the venue and details.' : 'Anyone can find your event and see the address. Keep private addresses out.'} You can’t switch between public and invite only after saving.
      </Text>
      {personal && !editing && people.map(person => (
        <Choice label={person.name} key={person.id} selected={guests.includes(person.id)} onPress={() => invite(toggleItem(guests, person.id))}>
          <Avatar profile={person} size="small" />
        </Choice>
      ))}
      <ListAudience field={editor.list} />
    </View>
  )
}

function Admission({ editor }: Props) {
  const { event, patch } = editor
  const [price, setPrice] = useState(String(event.price))
  function change(next: string) {
    setPrice(next)
    patch({ price: Number(next.replace(',', '.')) })
  }
  return (
    <View style={ui.column}>
      <Text style={ui.h3}>Guest details</Text>
      <Field label="Capacity" hint="A waitlist opens when full." keyboardType="number-pad" maxLength={6}
        value={String(event.capacity || '')} onChangeText={value => patch({ capacity: Number(value) })} />
      <Field label="Price at the door (€)" hint="Use 0 for free entry." keyboardType="decimal-pad" value={price} onChangeText={change} />
      <Toggle label="Easy to join solo" checked={event.solo} change={solo => patch({ solo })} />
    </View>
  )
}

function EditorActions({ editor, fixed }: Props & { fixed: boolean }) {
  const label = editor.dates > 1 ? `Publish ${editor.dates} dates` : 'Publish event'
  async function save(draft: boolean) {
    const id = await editor.save(draft)
    if (!id) return
    if (fixed && router.canGoBack()) return back()
    router.replace(`/manage/${id}`)
  }

  if (editor.changed) return (
    <View style={ui.card} accessibilityRole="alert">
      <Text style={ui.bold}>This event changed while you were editing.</Text>
      <Text style={ui.hint}>Copy anything you want to keep before loading the latest version.</Text>
      <Button label="Discard edits and reload" tone="outline" onPress={editor.reload} />
    </View>
  )
  return (
    <View style={ui.column}>
      <Button label={fixed ? 'Save changes' : label} disabled={editor.pending} tone="sunny" onPress={() => save(false)} />
      {!fixed && editor.dates === 1 && <Button label="Save draft" tone="outline" disabled={editor.pending} onPress={() => save(true)} />}
    </View>
  )
}

export function EventEditor(options: EditOptions) {
  const { session } = useEventplace()
  const editor = useEditor(options)
  const fixed = Boolean(options.current)
  const title = options.companion ? 'Make a private plan' : 'Create event'

  return (
    <Page>
      <Toolbar title={fixed ? 'Edit event' : title} />
      <CoverPicker editor={editor} />
      <View style={ui.line}>
        <Avatar profile={session.me} size="small" /><Text style={ui.hint}>Hosting as {session.me.name}</Text>
      </View>
      <Details editor={editor} />
      <Audience editing={fixed} editor={editor} />
      {options.companion && (
        <Text style={ui.hint}>Plan a meetup for {options.companion.title} · {displayDate(options.companion.start)}. Your friends RSVP separately to the public event.</Text>
      )}
      <Schedule creating={!fixed && !options.companion} editor={editor} />
      <Admission key={editor.revision} editor={editor} />
      <EditorActions fixed={fixed} editor={editor} />
    </Page>
  )
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: { width: '30.8%', aspectRatio: 1.3, borderRadius: 13, overflow: 'hidden', backgroundColor: c.mist },
  coverChip: { position: 'absolute', bottom: 12, right: 12 },
  check: { position: 'absolute', right: 6, top: 6, backgroundColor: c.sunshine, padding: 4, borderRadius: 20 }
})
