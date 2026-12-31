import { createContext, useContext } from 'react'

// What a program can ask of the desktop: open, become, crash, leave the theme.
export const Os = createContext(null)

const useOs = () => useContext(Os)

export default useOs
