import { STATION_NAME } from './station-name'

/** The slash command the mod adds: `/radio`. */
export const RADIO_COMMAND = {
  name: 'radio',
  description: `Open ${STATION_NAME} in your web browser`,
} as const
