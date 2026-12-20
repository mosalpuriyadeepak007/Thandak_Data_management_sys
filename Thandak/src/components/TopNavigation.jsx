import { workbookSections } from '../data/crmData'
import Icon from './Icon'

const navigation = [
  { title: 'Overview', icon: 'overview' },
  ...workbookSections.map((section) => ({
    title: section.title,
    icon: ({
      customers: 'customers',
      contracts: 'contracts',
      products: 'products',
      employees: 'employees',
      installations: 'installations',
      services: 'services',
    })[section.key],
  })),
]

function TopNavigation({ activeView, onNavigate, query, onQueryChange, onCreate }) {
  const createLabel = activeView === 'Overview' ? 'Add customer' : 'Add record'

  return (
    <header className="app-header">
      <div className="header-main">
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); onNavigate('Overview') }}>
          <span className="brand-mark">t<span>.</span></span>
          <span className="brand-copy"><strong>thandak</strong><small>service suite</small></span>
        </a>
        <div className="header-actions">
          <label className="search-box">
            <Icon name="search" size={17} />
            <input
              aria-label="Search current records"
              placeholder="Search records..."
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
            />
          </label>
          <button className="button button-primary" onClick={onCreate}>
            <Icon name="plus" size={16} />{createLabel}
          </button>
        </div>
      </div>
      <nav className="main-nav" aria-label="Workbook sections">
        {navigation.map((item) => (
          <button
            key={item.title}
            className={`nav-link${activeView === item.title ? ' active' : ''}`}
            onClick={() => onNavigate(item.title)}
            aria-current={activeView === item.title ? 'page' : undefined}
          >
            <Icon name={item.icon} size={16} />
            <span>{item.title}</span>
          </button>
        ))}
      </nav>
    </header>
  )
}

export default TopNavigation
