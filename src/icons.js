import {
	FaBuildingColumns,
	FaChartColumn,
	FaClapperboard,
	FaCode,
	FaComputer,
	FaEnvelope,
	FaFolderOpen,
	FaGlobe,
	FaGraduationCap,
	FaHeadset,
	FaImages,
	FaMusic,
	FaRobot,
	FaRoute,
	FaScrewdriverWrench,
	FaShieldHalved,
} from 'react-icons/fa6'

// One icon for every stop on the journey, by its id in resumeData.js.
export const STOP_ICONS = {
	shivam: FaComputer,
	gtu: FaGraduationCap,
	numerator: FaChartColumn,
	freelance: FaCode,
	conestoga: FaGlobe,
	nullzec: FaShieldHalved,
	kellyconnect: FaHeadset,
	canyon: FaClapperboard,
	gatestone: FaBuildingColumns,
	accenture: FaRobot,
}

// And one for every section, by its id on the page.
export const SECTION_ICONS = {
	journey: FaRoute,
	projects: FaFolderOpen,
	skills: FaScrewdriverWrench,
	graphics: FaImages,
	productions: FaMusic,
	contact: FaEnvelope,
}
