import React from 'react'
import Header from './components/Header'
import Portfolio from './components/Portfolio'
import Resume from './components/Resume'
import Graphics from './components/Graphics'
import Music from './components/Music'
import Footer from './components/Footer'
import resumeData from './resumeData'

const App = () => (
	<>
		<Header resumeData={resumeData} />
		<main>
			<Portfolio resumeData={resumeData} />
			<Resume resumeData={resumeData} />
			<Graphics resumeData={resumeData} />
			<Music resumeData={resumeData} />
		</main>
		<Footer resumeData={resumeData} />
	</>
)

export default App
