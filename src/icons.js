import {
	FaBriefcase,
	FaBuildingColumns,
	FaChartColumn,
	FaClapperboard,
	FaCode,
	FaComputer,
	FaEnvelope,
	FaFolderOpen,
	FaGlobe,
	FaGraduationCap,
	FaHandHoldingHeart,
	FaHeadset,
	FaImages,
	FaMusic,
	FaRobot,
	FaRoute,
	FaScrewdriverWrench,
	FaShieldHalved,
} from 'react-icons/fa6'

// One icon for every stop on the journey, by its id in content.json.
const STOP_ICONS = {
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

// for stops added in the dashboard
const KIND_ICONS = {
	work: FaBriefcase,
	freelance: FaCode,
	volunteer: FaHandHoldingHeart,
	study: FaGraduationCap,
}

export const stopIcon = ({ id, kind }) => STOP_ICONS[id] || KIND_ICONS[kind]

// And one for every section, by its id on the page.
export const SECTION_ICONS = {
	journey: FaRoute,
	projects: FaFolderOpen,
	skills: FaScrewdriverWrench,
	graphics: FaImages,
	productions: FaMusic,
	contact: FaEnvelope,
}
