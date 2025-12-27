
import './styles/quasar.scss'
import '@quasar/extras/roboto-font/roboto-font.css'
import '@quasar/extras/material-icons/material-icons.css'
import { Notify } from 'quasar' // Import Notify plugin

// To be used on app.use(Quasar, { ... })
export default {
  config: {},
  plugins: {
    Notify // Register Notify plugin
  }
}