import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import WeatherAppUI from './weatherUI/weather'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <div>
        <WeatherAppUI/>
      </div>
    </>
  )
}

export default App
