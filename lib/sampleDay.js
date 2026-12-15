import { newId } from './storage'
import { todayISO } from './format'

// A realistic day on a fictional Malayalam feature. All names are made up.
// Scenes are deliberately listed out of order so the sorting is visible.
export function sampleDay() {
  return {
    shootDay: {
      title: 'Kaayal Kaattu: Day 14',
      // Today's date, so the "Up next" highlight shows during a demo.
      date: todayISO(),
      location: 'Fort Kochi Beach, Kochi',
      generalCall: '6:00 AM',
      notes:
        'Ferry unit at the Fort Kochi jetty by 6:30. Golden-hour shots at the Chinese fishing nets, so keep reflectors ready. Rain covers with the art department. Unit moves to Varkala cliff tomorrow; Calicut beach schedule out on Friday.',
    },
    scenes: [
      { id: newId(), number: '15A', description: "Argument at Ammachi's tea shop", time: '10:00 AM' },
      { id: newId(), number: '12', description: 'Hari meets Meera at the ferry jetty', time: '7:30 AM' },
      { id: newId(), number: '9', description: 'Unni cycles through Princess Street', time: '9:00 AM' },
      { id: newId(), number: '27', description: 'Lunch at the toddy shop, the whole family', time: '1:30 PM' },
      { id: newId(), number: '31', description: 'Confession by the fishing nets at dusk', time: '5:15 PM' },
    ],
    cast: [
      { id: newId(), name: 'Nikhil Varghese', character: 'Hari', callTime: '6:30 AM' },
      { id: newId(), name: 'Devika Menon', character: 'Meera', callTime: '6:45 AM' },
      { id: newId(), name: 'Jojo Kurian', character: 'Unni', callTime: '8:15 AM' },
      { id: newId(), name: 'Leela Thomas', character: 'Ammachi', callTime: '9:15 AM' },
      { id: newId(), name: 'Sabu Pillai', character: 'Kuttan Chettan', callTime: '12:30 PM' },
    ],
  }
}
