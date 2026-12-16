/**
 * plugins/index.js
 *
 * Automatically included in `./src/main.js`
 */

// Plugins
import vuetify from './vuetify'
import pinia from '@/stores'
import router from '@/router'


export function registerPlugins (app) {
  // Pinia before the router: the router's guards use a store.
  app
    .use(vuetify)
    .use(pinia)
    .use(router)
}
