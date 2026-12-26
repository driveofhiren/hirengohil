import React, { lazy, Suspense } from 'react'
import ReactDOM from 'react-dom'
import './index.css'
import App from './App'
import { isDraft } from './resumeData'
import * as serviceWorker from './serviceWorker'

// for the owner, to change what the site says
const Admin = lazy(() => import('./admin/Admin'))

const admin = window.location.pathname.replace(/\/$/, '') === '/admin'

ReactDOM.render(
	admin ? (
		<Suspense fallback={null}>
			<Admin />
		</Suspense>
	) : (
		<>
			{isDraft && (
				<p className="draft-note">
					Only you see this. Go back to the dashboard to publish it.
				</p>
			)}
			<App />
		</>
	),
	document.getElementById('root')
)

serviceWorker.unregister()
