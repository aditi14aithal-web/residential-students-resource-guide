import { useState } from 'react'
import { Coffee, Plus, Utensils } from 'lucide-react'
import { Field, Modal, PageTitle, RecordForm, useToast } from '../components/ui'
import { useHostel } from '../context/HostelContext'
import { addDays, dayNumber, isoDay, monthName, weekday } from '../lib/dates'
import type { Meal } from '../types'

const MEALS: { name: Meal; time: string }[] = [
  { name: 'Breakfast', time: '7:30 – 9:30 am' },
  { name: 'Lunch', time: '12:30 – 2:30 pm' },
  { name: 'Snacks', time: '4:30 – 5:30 pm' },
  { name: 'Dinner', time: '7:30 – 9:30 pm' },
]

export default function MenuPage() {
  const { user, menu, save } = useHostel()
  const [date, setDate] = useState(isoDay())
  const [open, setOpen] = useState(false)
  const [meal, setMeal] = useState<Meal>('Breakfast')
  const { flash, toast } = useToast()
  const week = Array.from({ length: 7 }, (_, index) => addDays(isoDay(), index))
  const day = menu.find((item) => item.id === weekday(date))
  if (!day) return null
  const admin = user?.role === 'Admin'

  return (
    <>
      <PageTitle
        eyebrow="THE DAILY TABLE"
        title="Mess menu"
        description={admin ? 'A change is for this day in every week.' : 'The food for the next seven days.'}
        action={admin ? <button className="primary-btn" onClick={() => setOpen(true)}><Plus size={17} /> Edit menu</button> : undefined}
      />
      <div className="menu-hero">
        <div className="menu-hero-copy"><span>{date === isoDay() ? 'TODAY' : weekday(date).toUpperCase()} AT THE HOSTEL MESS</span><h2>Good food.<br /><em>Good company.</em></h2><p>Tell the warden before 10 am if you need a special diet.</p></div>
        <div className="menu-food-art" aria-hidden="true"><div className="food-circle"><Utensils size={45} /></div></div>
      </div>
      <div className="day-tabs">
        {week.map((item) => (
          <button className={date === item ? 'day-tab active-day' : 'day-tab'} aria-pressed={date === item} key={item} onClick={() => setDate(item)}>
            <span>{weekday(item).slice(0, 3)}</span><strong>{dayNumber(item)}</strong><small>{monthName(item)}</small>
          </button>
        ))}
      </div>
      <div className="meal-grid">
        {MEALS.map(({ name, time }, index) => (
          <article className="meal-card" key={name}>
            <div className={`meal-icon meal-icon-${index}`}><Coffee size={20} /></div>
            <div className="meal-time">{name.toUpperCase()}</div>
            <h3>{day.meals[name]}</h3>
            <div className="meal-meta"><span>{time}</span></div>
          </article>
        ))}
      </div>
      {open && (
        <Modal title={`Change the menu for ${day.id}`} close={() => setOpen(false)}>
          <RecordForm submitLabel="Save menu" onSave={async (value) => {
            await save('menu', { ...day, meals: { ...day.meals, [meal]: value('dish') } })
            setOpen(false)
            flash('The students can see the new menu.')
          }}>
            <Field label="Meal"><select value={meal} onChange={(event) => setMeal(event.target.value as Meal)}>{MEALS.map(({ name }) => <option key={name}>{name}</option>)}</select></Field>
            <Field label="Food"><input key={meal} name="dish" defaultValue={day.meals[meal]} required maxLength={200} /></Field>
          </RecordForm>
        </Modal>
      )}
      {toast}
    </>
  )
}
