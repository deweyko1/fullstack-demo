import { useState, useMemo, useCallback, useRef, useEffect } from 'react'

// ===================== HELPERS =====================
const firstNames = ['Alice','Bob','Carol','Dave','Eve','Frank','Grace','Hank','Ivy','Jack','Kate','Leo','Mia','Noah','Olivia','Paul','Quinn','Rosa','Sam','Tina']
const lastNames = ['Smith','Johnson','Williams','Brown','Jones','Garcia','Miller','Davis','Rodriguez','Martinez','Hernandez','Lopez','Gonzalez','Wilson','Anderson','Thomas','Taylor','Moore','Jackson','Martin']
const roles = ['Admin','Editor','Viewer']
const statuses = ['Active','Active','Active','Active','Inactive','Pending']
function randomDate() { const s=new Date(2020,0,1).getTime(), e=new Date(2025,11,31).getTime(); return new Date(s+Math.random()*(e-s)).toISOString().split('T')[0] }
function fmtDate(d: string) { return new Date(d).toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'}) }
function fmtNum(n: number) { return n.toLocaleString() }
function randName() { return firstNames[Math.random()*firstNames.length|0]+' '+lastNames[Math.random()*lastNames.length|0] }
function randEmail(name: string) { const p=name.toLowerCase().split(' '); return p[0]+'.'+p[1]+'@example.com' }

const gridTypes = [
  { id: 'standard', label: 'Standard', icon: '📋' },
  { id: 'expandable', label: 'Expandable', icon: '🔽' },
  { id: 'inlineedit', label: 'Inline Edit', icon: '✏️' },
  { id: 'grouped', label: 'Grouped', icon: '📊' },
  { id: 'tree', label: 'Tree Grid', icon: '🌳' },
]

// ===================== 1. STANDARD =====================
interface StdUser { id: number; name: string; email: string; role: string; status: string; joined: string; progress: number }
const stdCols = [{key:'name',label:'Name'},{key:'email',label:'Email'},{key:'role',label:'Role'},{key:'status',label:'Status'},{key:'joined',label:'Joined'},{key:'progress',label:'Progress'}]
function genStdUsers(n:number):StdUser[]{return Array.from({length:n},(_,i)=>{const n=randName();return{id:i+1,name:n,email:randEmail(n),role:roles[Math.random()*roles.length|0],status:statuses[Math.random()*statuses.length|0],joined:randomDate(),progress:Math.random()*101|0}})}

// ===================== 2. EXPANDABLE =====================
interface ExpUser {id:number;name:string;email:string;role:string;dept:string;location:string;bio:string;skills:string[];projects:number;rating:number;joined:string}
const depts = ['Engineering','Design','Marketing','Sales','Support']
const locs = ['San Francisco','New York','London','Berlin','Tokyo','Singapore']
const skillPool = ['Vue.js','React','TypeScript','Node.js','Python','Docker','Kubernetes','AWS','Figma','UI/UX','Go','Rust','PostgreSQL','MongoDB','Redis']
const bios = ['Passionate about building great user experiences.','Full-stack developer with 8 years of experience.','Design-first thinker who codes.','Results-driven team player.','Always learning new technologies.']
function genExpUsers(n:number):ExpUser[]{return Array.from({length:n},(_,i)=>{const n=randName();const k=Math.floor(Math.random()*4)+2;const skills:string[]=[];for(let j=0;j<k;j++){const s=skillPool[Math.random()*skillPool.length|0];if(!skills.includes(s))skills.push(s)}return{id:i+1,name:n,email:randEmail(n),role:roles[Math.random()*roles.length|0],dept:depts[Math.random()*depts.length|0],location:locs[Math.random()*locs.length|0],bio:bios[Math.random()*bios.length|0],skills,projects:Math.random()*30|0,rating:+(3+Math.random()*2).toFixed(1),joined:randomDate()}})}
function skillColor(s:string){const c=['#667eea','#00dc82','#ff6b6b','#ffd93d','#764ba2','#4d96ff','#ff9f43','#1dd1a1'];return c[s.length%c.length]+'22'}

// ===================== 3. INLINE EDIT =====================
const categories = ['Electronics','Clothing','Food','Books','Home']
const prodStatuses = ['Active','Low Stock','Out of Stock','Discontinued']
const products = ['Wireless Mouse','USB-C Hub','Mechanical Keyboard','Bluetooth Speaker','Laptop Stand','Canvas Backpack','Cotton T-Shirt','Denim Jacket','Running Shoes','Wool Scarf','Organic Green Tea','Dark Chocolate','Mixed Nuts','Protein Bar','Olive Oil','The Art of Coding','Data Structures','Design Patterns','Clean Code','JavaScript Guide','LED Desk Lamp','Throw Pillow','Wall Clock','Plant Pot','Scented Candle']
interface InlItem {id:number;name:string;category:string;price:number;stock:number;status:string}
function genInlData():InlItem[]{const used=new Set<string>();const data:InlItem[]=[];let attempts=0;while(data.length<12&&attempts<100){const p=products[Math.random()*products.length|0];if(!used.has(p)){used.add(p);data.push({id:data.length+1,name:p,category:categories[Math.random()*categories.length|0],price:+(5+Math.random()*295).toFixed(2),stock:Math.random()*200|0,status:prodStatuses[Math.random()*prodStatuses.length|0]})}attempts++}return data}

// ===================== 4. GROUPED =====================
const regions = ['North America','Europe','Asia Pacific','Latin America']
const quarters = ['Q1 2025','Q2 2025','Q3 2025','Q4 2025']
const prodNames = ['Cloud Storage License','Analytics Dashboard','API Gateway','CDN Bandwidth','Database Instance','AI Model API','Email Service','Compute Hours']
function genOrders(n:number){return Array.from({length:n},(_,i)=>({id:i+1,region:regions[Math.random()*regions.length|0],category:categories[Math.random()*categories.length|0],quarter:quarters[Math.random()*quarters.length|0],product:prodNames[Math.random()*prodNames.length|0],sales:+(500+Math.random()*15000).toFixed(2),units:Math.random()*200+10|0,profit:+-2000+Math.random()*8000|0}))}

// ===================== 5. TREE =====================
interface TreeNode {id:string;name:string;icon:string;type:string;headcount:number;budget:number;status:string;location:string;children:TreeNode[]}
const treeData: TreeNode = {id:'root',name:'Acme Corp',icon:'🏢',type:'HQ',headcount:0,budget:0,status:'Active',location:'San Francisco',children:[
  {id:'eng',name:'Engineering',icon:'⚙️',type:'Department',headcount:0,budget:0,status:'Active',location:'SF',children:[
    {id:'frontend',name:'Frontend',icon:'🎨',type:'Team',headcount:12,budget:2400000,status:'Active',location:'SF',children:[]},
    {id:'backend',name:'Backend',icon:'🖥️',type:'Team',headcount:18,budget:3600000,status:'Active',location:'SF',children:[]},
    {id:'devops',name:'DevOps',icon:'☁️',type:'Team',headcount:8,budget:1600000,status:'Active',location:'Remote',children:[]},
    {id:'qa',name:'QA',icon:'🔍',type:'Team',headcount:6,budget:900000,status:'Active',location:'SF',children:[]},
  ]},
  {id:'design',name:'Design',icon:'🎯',type:'Department',headcount:0,budget:0,status:'Active',location:'NYC',children:[
    {id:'ux',name:'UX Research',icon:'🧪',type:'Team',headcount:5,budget:750000,status:'Active',location:'NYC',children:[]},
    {id:'product-design',name:'Product Design',icon:'✨',type:'Team',headcount:9,budget:1350000,status:'Active',location:'NYC',children:[]},
    {id:'brand',name:'Brand & Marketing',icon:'📣',type:'Team',headcount:4,budget:800000,status:'Active',location:'London',children:[]},
  ]},
  {id:'sales',name:'Sales & Marketing',icon:'📈',type:'Department',headcount:0,budget:0,status:'Active',location:'London',children:[
    {id:'enterprise',name:'Enterprise Sales',icon:'💼',type:'Team',headcount:14,budget:2800000,status:'Active',location:'London',children:[]},
    {id:'sdr',name:'SDR Team',icon:'📞',type:'Team',headcount:8,budget:1200000,status:'Active',location:'Berlin',children:[]},
    {id:'marketing',name:'Digital Marketing',icon:'📱',type:'Team',headcount:7,budget:2100000,status:'Active',location:'London',children:[]},
    {id:'content',name:'Content',icon:'✍️',type:'Team',headcount:3,budget:450000,status:'Pending',location:'Remote',children:[]},
  ]},
  {id:'ops',name:'Operations',icon:'🔧',type:'Department',headcount:0,budget:0,status:'Active',location:'Tokyo',children:[
    {id:'hr',name:'HR',icon:'👥',type:'Team',headcount:6,budget:900000,status:'Active',location:'Tokyo',children:[]},
    {id:'finance',name:'Finance',icon:'💰',type:'Team',headcount:5,budget:750000,status:'Active',location:'Tokyo',children:[]},
    {id:'legal',name:'Legal',icon:'⚖️',type:'Team',headcount:3,budget:600000,status:'Active',location:'Singapore',children:[]},
  ]},
]}

function flattenTree(node: TreeNode, expanded: Set<string>, depth=0, parentVisible=true): (TreeNode & {depth:number;visible:boolean})[] {
  const visible = parentVisible
  const result: (TreeNode & {depth:number;visible:boolean})[] = [{...node,depth,visible}]
  if (visible && expanded.has(node.id)) {
    node.children.forEach(c => result.push(...flattenTree(c, expanded, depth+1, true)))
  }
  return result
}

function countChildren(node: TreeNode): number {
  let count = node.children.length
  node.children.forEach(c => count += countChildren(c))
  return count
}

// =====================================================
// COMPONENT
// =====================================================
export default function DataGridExamples() {
  const [activeGrid, setActiveGrid] = useState('standard')

  // ---- 1. Standard ----
  const [stdUsers, setStdUsers] = useState<StdUser[]>(() => genStdUsers(87))
  const stdNextId = useRef(88)
  const [stdSearch, setStdSearch] = useState('')
  const [stdRole, setStdRole] = useState('')
  const [stdStatus, setStdStatus] = useState('')
  const [stdSortKey, setStdSortKey] = useState('name')
  const [stdSortDir, setStdSortDir] = useState<'asc'|'desc'>('asc')
  const [stdSize, setStdSize] = useState(10)
  const [stdPage, setStdPage] = useState(1)
  const [stdSelected, setStdSelected] = useState<Set<number>>(new Set())

  const stdToggleSort = useCallback((k: string) => {
    setStdSortKey(prev => {
      if (prev === k) setStdSortDir(d => d === 'asc' ? 'desc' : 'asc')
      else setStdSortDir('asc')
      return k
    })
  }, [])

  const stdFiltered = useMemo(() => {
    let d = stdUsers
    if (stdSearch) { const q = stdSearch.toLowerCase(); d = d.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)) }
    if (stdRole) d = d.filter(u => u.role === stdRole)
    if (stdStatus) d = d.filter(u => u.status === stdStatus)
    return [...d].sort((a, b) => {
      const av = a[stdSortKey as keyof StdUser] as string|number
      const bv = b[stdSortKey as keyof StdUser] as string|number
      return typeof av === 'string'
        ? stdSortDir === 'asc' ? av.localeCompare(bv as string) : (bv as string).localeCompare(av)
        : stdSortDir === 'asc' ? av - bv : bv - av
    })
  }, [stdUsers, stdSearch, stdRole, stdStatus, stdSortKey, stdSortDir])

  const stdTotalPages = Math.max(1, Math.ceil(stdFiltered.length / stdSize))
  const stdPaged = useMemo(() => { const s = (stdPage - 1) * stdSize; return stdFiltered.slice(s, s + stdSize) }, [stdFiltered, stdPage, stdSize])
  const stdFrom = stdFiltered.length ? (stdPage - 1) * stdSize + 1 : 0
  const stdTo = Math.min(stdPage * stdSize, stdFiltered.length)
  const stdPages = useMemo(() => { const p=[]; let s=Math.max(1,stdPage-2), e=Math.min(stdTotalPages,s+4); if(e-s<4) s=Math.max(1,e-4); for(let i=s;i<=e;i++) p.push(i); return p }, [stdPage, stdTotalPages])
  const stdAllSelected = stdPaged.length > 0 && stdPaged.every(r => stdSelected.has(r.id))
  const stdSomeSelected = stdPaged.some(r => stdSelected.has(r.id))

  useEffect(() => { setStdPage(1) }, [stdSearch, stdRole, stdStatus, stdSize])

  const addStdRow = useCallback(() => {
    const n = randName(); const id = stdNextId.current++
    setStdUsers(prev => [{id,name:n,email:randEmail(n),role:roles[Math.random()*roles.length|0],status:statuses[Math.random()*statuses.length|0],joined:randomDate(),progress:Math.random()*101|0},...prev])
    setStdPage(1)
  }, [])

  // ---- 2. Expandable ----
  const [expData] = useState<ExpUser[]>(() => genExpUsers(12))
  const [expExpanded, setExpExpanded] = useState<Set<number>>(new Set())
  const [expAllExpanded, setExpAllExpanded] = useState(false)
  useEffect(() => {
    const s = new Set<number>()
    if (expAllExpanded) expData.forEach(r => s.add(r.id))
    setExpExpanded(s)
  }, [expAllExpanded, expData])
  const toggleExp = useCallback((id: number) => setExpExpanded(prev => { const n=new Set(prev); if(n.has(id)) n.delete(id); else n.add(id); return n }), [])

  // ---- 3. Inline Edit ----
  const [inlData, setInlData] = useState<InlItem[]>(() => genInlData())
  const inlNextId = useRef(13)
  const [inlEditing, setInlEditing] = useState<number|null>(null)
  const [inlField, setInlField] = useState('')
  const [inlValue, setInlValue] = useState<any>('')
  const editInputRef = useRef<HTMLInputElement|null>(null)

  const startEdit = useCallback((id:number,field:string,val:any) => {
    setInlEditing(id); setInlField(field); setInlValue(val)
    setTimeout(() => editInputRef.current?.focus(), 0)
  }, [])
  const saveEditInline = useCallback((id:number,field:string) => {
    setInlData(prev => prev.map(x => x.id === id ? {...x, [field]: inlValue} : x))
    setInlEditing(null)
  }, [inlValue])
  const addInlineRow = useCallback(() => {
    const id = inlNextId.current++; const p = products[Math.random()*products.length|0]
    setInlData(prev => [{id,name:p,category:categories[Math.random()*categories.length|0],price:+(5+Math.random()*295).toFixed(2),stock:Math.random()*200|0,status:prodStatuses[Math.random()*prodStatuses.length|0]},...prev])
  }, [])

  // ---- 4. Grouped ----
  const [grpData] = useState(() => genOrders(48))
  const [grpBy, setGrpBy] = useState('region')

  interface Group {key:string;count:number;totalSales:number;totalUnits:number;totalProfit:number;rows:typeof grpData}
  const [groupExpanded, setGroupExpanded] = useState<Set<string>>(new Set(regions))
  const toggleGroup = useCallback((k:string) => setGroupExpanded(prev => { const n=new Set(prev); if(n.has(k)) n.delete(k); else n.add(k); return n }), [])

  const groupedData = useMemo(() => {
    const groups = new Map<string,typeof grpData>()
    grpData.forEach(r => { const k=(r as any)[grpBy]; if(!groups.has(k)) groups.set(k,[]); groups.get(k)!.push(r) })
    return Array.from(groups.entries()).map(([key,rows]):Group => ({
      key, count: rows.length, totalSales: +rows.reduce((s,r)=>s+r.sales,0).toFixed(2),
      totalUnits: rows.reduce((s,r)=>s+r.units,0), totalProfit: rows.reduce((s,r)=>s+r.profit,0), rows
    }))
  }, [grpData, grpBy])

  const grandTotal = useMemo(() => ({
    sales: +grpData.reduce((s,r)=>s+r.sales,0).toFixed(2),
    units: grpData.reduce((s,r)=>s+r.units,0),
    profit: grpData.reduce((s,r)=>s+r.profit,0),
  }), [grpData])

  // ---- 5. Tree ----
  const [treeExpanded, setTreeExpanded] = useState<Set<string>>(new Set(['eng','design','sales','ops']))
  const [treeAllExpanded, setTreeAllExpanded] = useState(false)

  useEffect(() => {
    if (treeAllExpanded) {
      const s = new Set<string>(); const walk = (n: TreeNode) => { if(n.children.length){s.add(n.id);n.children.forEach(walk)} }; walk(treeData); setTreeExpanded(s)
    }
  }, [treeAllExpanded])

  const toggleTreeNode = useCallback((id:string) => setTreeExpanded(prev => { const n=new Set(prev); if(n.has(id)) n.delete(id); else n.add(id); return n }), [])
  const treeFlat = useMemo(() => flattenTree(treeData, treeExpanded), [treeExpanded])

  const renderRoleBadge = (role: string, prefix='role-') => <span className={`role-badge ${prefix}${role.toLowerCase()}`}>{role}</span>
  const renderStatusBadge = (status: string, prefix='status-') => (
    <span className={`status-badge ${prefix}${status.toLowerCase().replace(/\s/g,'')}`}>
      <span className="status-dot"></span>{status}
    </span>
  )
  const renderProgress = (pct: number) => (
    <span className="progress-cell">
      <span className="progress-bar-track">
        <span className={`progress-bar-fill${pct<30?' progress-low':pct<70?' progress-mid':' progress-high'}`} style={{width:pct+'%'}}></span>
      </span>
      <span className="progress-label">{pct}%</span>
    </span>
  )

  return (
    <div className="grids-container">
      <p className="section-desc">Five data grid patterns: Standard, Expandable, Inline Edit, Grouped, and Tree.</p>

      {/* Sub-tab bar */}
      <nav className="grid-sub-tabs">
        {gridTypes.map(g => (
          <button key={g.id} className={`sub-tab${activeGrid===g.id?' active':''}`} onClick={() => setActiveGrid(g.id)}>
            <span>{g.icon}</span><span>{g.label}</span>
          </button>
        ))}
      </nav>

      {/* ==== 1. STANDARD GRID ==== */}
      {activeGrid === 'standard' && (
        <div className="grid-section">
          <div className="datagrid-toolbar">
            <div className="toolbar-left">
              <div className="search-wrapper">
                <span className="search-icon">🔍</span>
                <input type="text" className="search-input" placeholder="Search users..." value={stdSearch} onChange={e=>setStdSearch(e.target.value)} />
                {stdSearch && <button className="search-clear" onClick={()=>setStdSearch('')}>✕</button>}
              </div>
              <select className="filter-select" value={stdRole} onChange={e=>setStdRole(e.target.value)}>
                <option value="">All Roles</option><option>Admin</option><option>Editor</option><option>Viewer</option>
              </select>
              <select className="filter-select" value={stdStatus} onChange={e=>setStdStatus(e.target.value)}>
                <option value="">All Status</option><option>Active</option><option>Inactive</option><option>Pending</option>
              </select>
            </div>
            <div className="toolbar-right">
              {stdSelected.size>0 && <span className="selection-info">{stdSelected.size} selected</span>}
              <button className="tb-btn" disabled={stdSelected.size===0} onClick={()=>setStdSelected(new Set())}>Clear</button>
              <button className="tb-btn primary" onClick={addStdRow}>+ Add</button>
            </div>
          </div>
          <div className="datagrid-table-wrapper">
            <table className="datagrid-table">
              <thead><tr>
                <th className="th-checkbox"><input type="checkbox" checked={stdAllSelected} ref={el=>{if(el)el.indeterminate=stdSomeSelected&&!stdAllSelected}} onChange={()=>{if(stdAllSelected)setStdSelected(new Set());else setStdSelected(new Set(stdPaged.map(r=>r.id)))}} /></th>
                {stdCols.map(c=><th key={c.key} className="th-sortable" onClick={()=>stdToggleSort(c.key)}><span className="th-content">{c.label}{stdSortKey===c.key&&<span className="sort-indicator">{stdSortDir==='asc'?'▲':'▼'}</span>}</span></th>)}
                <th className="th-actions">Actions</th>
              </tr></thead>
              <tbody>
                {!stdPaged.length ? (
                  <tr className="tr-empty"><td colSpan={stdCols.length+2} className="td-empty"><div className="empty-state"><span className="empty-icon">📋</span><p>No users found.</p><button className="tb-btn primary" onClick={()=>{setStdSearch('');setStdRole('');setStdStatus('')}}>Reset</button></div></td></tr>
                ) : stdPaged.map(r => (
                  <tr key={r.id} className={`tr-data${stdSelected.has(r.id)?' tr-selected':''}`} onClick={()=>setStdSelected(prev=>{const n=new Set(prev);if(n.has(r.id))n.delete(r.id);else n.add(r.id);return n})}>
                    <td className="td-checkbox" onClick={e=>e.stopPropagation()}><input type="checkbox" checked={stdSelected.has(r.id)} onChange={()=>setStdSelected(prev=>{const n=new Set(prev);if(n.has(r.id))n.delete(r.id);else n.add(r.id);return n})} /></td>
                    <td className="td-data">{r.name}</td>
                    <td className="td-data">{r.email}</td>
                    <td className="td-data">{renderRoleBadge(r.role)}</td>
                    <td className="td-data">{renderStatusBadge(r.status)}</td>
                    <td className="td-data date-cell">{fmtDate(r.joined)}</td>
                    <td className="td-data">{renderProgress(r.progress)}</td>
                    <td className="td-actions"><button className="action-btn" onClick={e=>{e.stopPropagation();setStdUsers(p=>p.filter(u=>u.id!==r.id));setStdSelected(p=>{const n=new Set(p);n.delete(r.id);return n})}}>🗑️</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="datagrid-footer">
            <span className="footer-info">Showing {stdFrom}-{stdTo} of {stdFiltered.length}</span>
            <div className="footer-right">
              <div className="page-size-selector"><label>Rows:</label><select value={stdSize} onChange={e=>setStdSize(Number(e.target.value))}><option value={5}>5</option><option value={10}>10</option><option value={20}>20</option><option value={50}>50</option></select></div>
              <div className="pagination">
                <button className="page-btn" disabled={stdPage<=1} onClick={()=>setStdPage(p=>p-1)}>‹</button>
                {stdPages.map(p=><button key={p} className={`page-btn${p===stdPage?' active':''}`} onClick={()=>setStdPage(p)}>{p}</button>)}
                <button className="page-btn" disabled={stdPage>=stdTotalPages} onClick={()=>setStdPage(p=>p+1)}>›</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==== 2. EXPANDABLE ==== */}
      {activeGrid === 'expandable' && (
        <div className="grid-section">
          <div className="datagrid-toolbar">
            <span className="toolbar-title">Click a row to expand details</span>
            <button className="tb-btn" onClick={()=>setExpAllExpanded(v=>!v)}>{expAllExpanded?'Collapse All':'Expand All'}</button>
          </div>
          <div className="datagrid-table-wrapper">
            <table className="datagrid-table">
              <thead><tr><th className="th-checkbox" style={{width:40}}></th><th>Name</th><th>Email</th><th>Role</th><th>Department</th><th>Location</th></tr></thead>
              <tbody>
                {expData.map(r => (
                  <tr key={r.id}><td colSpan={6} style={{padding:0}}>
                    <div className="expand-row-wrap">
                      <div className="expand-row-main tr-data" onClick={()=>toggleExp(r.id)}>
                        <span className="td-checkbox">{expExpanded.has(r.id)?'▼':'▶'}</span>
                        <span className="td-data">{r.name}</span>
                        <span className="td-data">{r.email}</span>
                        <span className="td-data">{renderRoleBadge(r.role)}</span>
                        <span className="td-data">{r.dept}</span>
                        <span className="td-data">{r.location}</span>
                      </div>
                      {expExpanded.has(r.id) && (
                        <div className="expand-detail">
                          <div className="detail-avatar">{r.name.split(' ').map(s=>s[0]).join('')}</div>
                          <div className="detail-fields">
                            <div className="detail-field"><span>Bio</span><p>{r.bio}</p></div>
                            <div className="detail-field"><span>Skills</span><div className="skill-chips">{r.skills.map(s=><span key={s} className="skill-chip" style={{background:skillColor(s)}}>{s}</span>)}</div></div>
                            <div className="detail-field"><span>Projects Completed</span><p>{r.projects}</p></div>
                            <div className="detail-field"><span>Member Since</span><p>{fmtDate(r.joined)}</p></div>
                          </div>
                          <div className="detail-stats">
                            <div className="detail-stat"><span className="ds-val">{r.projects}</span><span className="ds-lbl">Projects</span></div>
                            <div className="detail-stat"><span className="ds-val">{r.skills.length}</span><span className="ds-lbl">Skills</span></div>
                            <div className="detail-stat"><span className="ds-val">{r.rating}/5</span><span className="ds-lbl">Rating</span></div>
                          </div>
                        </div>
                      )}
                    </div>
                  </td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==== 3. INLINE EDIT ==== */}
      {activeGrid === 'inlineedit' && (
        <div className="grid-section">
          <div className="datagrid-toolbar">
            <span className="toolbar-title">Click any cell to edit inline — press Enter to save, Esc to cancel</span>
            <button className="tb-btn primary" onClick={addInlineRow}>+ Add Row</button>
          </div>
          <div className="datagrid-table-wrapper">
            <table className="datagrid-table">
              <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th className="th-actions">Actions</th></tr></thead>
              <tbody>
                {inlData.map(r => (
                  <tr key={r.id} className={`tr-data${inlEditing===r.id?' tr-editing':''}`}>
                    <td className="td-data" onClick={()=>startEdit(r.id,'name',r.name)}>
                      {inlEditing===r.id && inlField==='name'
                        ? <input ref={editInputRef} className="inline-input" value={inlValue} onChange={e=>setInlValue(e.target.value)} onBlur={()=>saveEditInline(r.id,'name')} onKeyDown={e=>{if(e.key==='Enter')saveEditInline(r.id,'name');if(e.key==='Escape')setInlEditing(null)}} />
                        : <span>{r.name}</span>}
                    </td>
                    <td className="td-data">
                      {inlEditing===r.id && inlField==='category'
                        ? <select className="inline-select" value={inlValue} onChange={e=>{setInlValue(e.target.value);setTimeout(()=>saveEditInline(r.id,'category'),0)}} onBlur={()=>saveEditInline(r.id,'category')}>
                            {categories.map(c=><option key={c}>{c}</option>)}
                          </select>
                        : <span onClick={()=>startEdit(r.id,'category',r.category)}>{renderRoleBadge(r.category,'role-')}</span>}
                    </td>
                    <td className="td-data" onClick={()=>startEdit(r.id,'price',r.price)}>
                      {inlEditing===r.id && inlField==='price'
                        ? <input className="inline-input inline-narrow" type="number" step="0.01" value={inlValue} onChange={e=>setInlValue(Number(e.target.value))} onBlur={()=>saveEditInline(r.id,'price')} onKeyDown={e=>{if(e.key==='Enter')saveEditInline(r.id,'price');if(e.key==='Escape')setInlEditing(null)}} />
                        : <span>${r.price.toFixed(2)}</span>}
                    </td>
                    <td className="td-data" onClick={()=>startEdit(r.id,'stock',r.stock)}>
                      {inlEditing===r.id && inlField==='stock'
                        ? <input className="inline-input inline-narrow" type="number" value={inlValue} onChange={e=>setInlValue(Number(e.target.value))} onBlur={()=>saveEditInline(r.id,'stock')} onKeyDown={e=>{if(e.key==='Enter')saveEditInline(r.id,'stock');if(e.key==='Escape')setInlEditing(null)}} />
                        : <span>{r.stock}</span>}
                    </td>
                    <td className="td-data">
                      {inlEditing===r.id && inlField==='status'
                        ? <select className="inline-select" value={inlValue} onChange={e=>{setInlValue(e.target.value);setTimeout(()=>saveEditInline(r.id,'status'),0)}} onBlur={()=>saveEditInline(r.id,'status')}>
                            {prodStatuses.map(s=><option key={s}>{s}</option>)}
                          </select>
                        : <span onClick={()=>startEdit(r.id,'status',r.status)}>{renderStatusBadge(r.status)}</span>}
                    </td>
                    <td className="td-actions"><button className="action-btn" onClick={()=>setInlData(p=>p.filter(x=>x.id!==r.id))}>🗑️</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==== 4. GROUPED ==== */}
      {activeGrid === 'grouped' && (
        <div className="grid-section">
          <div className="datagrid-toolbar">
            <div className="toolbar-left">
              <label className="group-label">Group by:</label>
              <select className="filter-select" value={grpBy} onChange={e=>setGrpBy(e.target.value)}>
                <option value="region">Region</option><option value="category">Category</option><option value="quarter">Quarter</option>
              </select>
            </div>
            <div className="toolbar-right"><span className="footer-info">{grpData.length} orders</span></div>
          </div>
          <div className="datagrid-table-wrapper">
            <table className="datagrid-table">
              <thead><tr><th>Region</th><th>Category</th><th>Quarter</th><th>Product</th><th>Sales</th><th>Units</th><th>Profit</th></tr></thead>
              <tbody>
                {groupedData.map(g => (
                  <tr key={g.key}><td colSpan={7} style={{padding:0}}>
                    <div className="group-block">
                      <div className="tr-group-header" onClick={()=>toggleGroup(g.key)}>
                        <div className="group-header-inner">
                          <span className="group-caret">{groupExpanded.has(g.key)?'▼':'▶'}</span>
                          <strong>{g.key}</strong>
                          <span className="group-summary">{g.count} orders · ${fmtNum(g.totalSales)} · {g.totalUnits} units</span>
                          <button className="tb-btn group-toggle-btn" onClick={e=>{e.stopPropagation();toggleGroup(g.key)}}>
                            {groupExpanded.has(g.key)?'Collapse':g.count+' items'}
                          </button>
                        </div>
                      </div>
                      {groupExpanded.has(g.key) && g.rows.map(r => (
                        <div key={r.id} className="group-row tr-data">
                          <span className="td-data">{r.region}</span>
                          <span className="td-data">{renderRoleBadge(r.category,'role-')}</span>
                          <span className="td-data">{r.quarter}</span>
                          <span className="td-data">{r.product}</span>
                          <span className="td-data" style={{fontWeight:600,color:'var(--accent)'}}>${r.sales.toLocaleString()}</span>
                          <span className="td-data">{r.units}</span>
                          <span className="td-data" style={{color:r.profit>=0?'#00a86b':'#d32f2f',fontWeight:600}}>{r.profit>=0?'+':''}${r.profit.toLocaleString()}</span>
                        </div>
                      ))}
                      <div className="tr-group-footer">
                        <span style={{textAlign:'right',fontWeight:600,gridColumn:'1/5'}}>Group totals:</span>
                        <span style={{fontWeight:700,color:'var(--accent)'}}>${fmtNum(g.totalSales)}</span>
                        <span style={{fontWeight:600}}>{g.totalUnits}</span>
                        <span style={{color:g.totalProfit>=0?'#00a86b':'#d32f2f',fontWeight:700}}>{g.totalProfit>=0?'+':''}$${fmtNum(g.totalProfit)}</span>
                      </div>
                    </div>
                  </td></tr>
                ))}
              </tbody>
              <tfoot>
                <tr><td colSpan={7} style={{padding:0}}>
                  <div className="tr-grand-total">
                    <span style={{textAlign:'right',fontWeight:700}}>Grand Total:</span>
                    <span style={{fontWeight:800,color:'var(--accent)'}}>$${fmtNum(grandTotal.sales)}</span>
                    <span style={{fontWeight:700}}>{grandTotal.units}</span>
                    <span style={{color:grandTotal.profit>=0?'#00a86b':'#d32f2f',fontWeight:800}}>{grandTotal.profit>=0?'+':''}$${fmtNum(grandTotal.profit)}</span>
                  </div>
                </td></tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* ==== 5. TREE ==== */}
      {activeGrid === 'tree' && (
        <div className="grid-section">
          <div className="datagrid-toolbar">
            <span className="toolbar-title">Hierarchical organization tree — click to expand/collapse branches</span>
            <button className="tb-btn" onClick={()=>setTreeAllExpanded(v=>!v)}>{treeAllExpanded?'Collapse All':'Expand All'}</button>
          </div>
          <div className="datagrid-table-wrapper">
            <table className="datagrid-table">
              <thead><tr><th style={{minWidth:280}}>Name / Department</th><th>Type</th><th>Headcount</th><th>Budget</th><th>Status</th><th>Location</th></tr></thead>
              <tbody>
                {treeFlat.filter(n=>n.visible).map(n => (
                  <tr key={n.id} className={`tr-data${n.children.length>0?' tr-tree-parent':''}`} onClick={()=>n.children.length>0&&toggleTreeNode(n.id)}>
                    <td className="td-data tree-name-cell" style={{paddingLeft:n.depth*24+12}}>
                      <span className="tree-toggle">{n.children.length>0?(treeExpanded.has(n.id)?'▼':'▶'):'　'}</span>
                      <span className="tree-icon">{n.icon}</span>
                      <span style={{fontWeight:n.children.length>0?700:400}}>{n.name}</span>
                    </td>
                    <td className="td-data">{renderRoleBadge(n.type)}</td>
                    <td className="td-data">{n.headcount}</td>
                    <td className="td-data" style={{fontWeight:600}}>${n.budget.toLocaleString()}</td>
                    <td className="td-data">{renderStatusBadge(n.status)}</td>
                    <td className="td-data date-cell">{n.location}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <style>{`
        .section-desc { color: var(--text-secondary); font-size: 0.9rem; margin: 0 0 16px 0; }

        .grid-sub-tabs { display: flex; gap: 6px; margin-bottom: 16px; flex-wrap: wrap; }
        .sub-tab { display: flex; align-items: center; gap: 6px; padding: 8px 16px; background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 8px; cursor: pointer; font-size: 0.85rem; color: var(--text-secondary); transition: all 0.2s; }
        .sub-tab:hover { border-color: var(--accent); color: var(--accent); }
        .sub-tab.active { background: var(--accent); color: white; border-color: var(--accent); }
        .grid-section { animation: fadeIn 0.25s ease; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }

        .datagrid-toolbar { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between; padding: 12px 16px; background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 10px 10px 0 0; border-bottom: none; }
        .toolbar-left { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
        .toolbar-right { display: flex; gap: 8px; align-items: center; }
        .toolbar-title { font-size: 0.85rem; color: var(--text-secondary); }
        .search-wrapper { position: relative; display: flex; align-items: center; }
        .search-icon { position: absolute; left: 10px; font-size: 0.85rem; pointer-events: none; }
        .search-input { padding: 8px 30px 8px 32px; border: 1px solid var(--border-color); border-radius: 8px; background: var(--card-bg); color: var(--text-primary); font-size: 0.85rem; width: 220px; outline: none; transition: border-color 0.2s; }
        .search-input:focus { border-color: var(--accent); }
        .search-clear { position: absolute; right: 6px; background: none; border: none; cursor: pointer; color: var(--text-secondary); font-size: 0.8rem; padding: 2px 4px; border-radius: 4px; }
        .search-clear:hover { background: rgba(0,0,0,0.05); }
        .filter-select { padding: 8px 12px; border: 1px solid var(--border-color); border-radius: 8px; background: var(--card-bg); color: var(--text-primary); font-size: 0.85rem; outline: none; cursor: pointer; }
        .filter-select:focus { border-color: var(--accent); }
        .selection-info { font-size: 0.8rem; color: var(--accent); font-weight: 600; }
        .tb-btn { padding: 8px 16px; border: 1px solid var(--border-color); border-radius: 8px; background: var(--card-bg); color: var(--text-primary); font-size: 0.8rem; cursor: pointer; white-space: nowrap; transition: all 0.2s; }
        .tb-btn:hover { border-color: var(--accent); }
        .tb-btn.primary { background: var(--accent); color: white; border-color: var(--accent); }
        .tb-btn.primary:hover { filter: brightness(1.1); }
        .tb-btn:disabled { opacity: 0.4; cursor: not-allowed; }
        .datagrid-table-wrapper { overflow-x: auto; border: 1px solid var(--border-color); border-top: none; }
        .datagrid-table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
        .datagrid-table thead { position: sticky; top: 0; z-index: 2; }
        .datagrid-table th { background: var(--card-bg); padding: 12px 10px; text-align: left; font-weight: 600; color: var(--text-primary); white-space: nowrap; border-bottom: 2px solid var(--border-color); user-select: none; }
        .th-sortable { cursor: pointer; }
        .th-sortable:hover { background: rgba(0,0,0,0.02); }
        .th-content { display: flex; align-items: center; gap: 4px; }
        .sort-indicator { font-size: 0.65rem; color: var(--accent); }
        .th-checkbox, .td-checkbox { width: 40px; text-align: center; }
        .th-actions { width: 70px; text-align: center; }
        .td-data { padding: 10px; border-bottom: 1px solid var(--border-color); color: var(--text-primary); }
        .tr-data { transition: background 0.15s; cursor: pointer; }
        .tr-data:hover { background: rgba(102,126,234,0.04); }
        .tr-selected { background: rgba(102,126,234,0.08) !important; }

        .empty-state { text-align: center; padding: 48px 20px; display: flex; flex-direction: column; align-items: center; gap: 8px; }
        .empty-icon { font-size: 3rem; }
        .empty-state p { margin: 0; color: var(--text-secondary); }

        .role-badge { font-size: 0.75rem; padding: 2px 10px; border-radius: 10px; font-weight: 600; display: inline-block; white-space: nowrap; }
        .role-admin, .role-electronics { background: rgba(102,126,234,0.12); color: #667eea; }
        .role-editor, .role-clothing { background: rgba(0,220,130,0.12); color: #00a86b; }
        .role-viewer, .role-food { background: rgba(255,217,61,0.15); color: #b8860b; }
        .role-books { background: rgba(255,107,107,0.1); color: #d32f2f; }
        .role-home { background: rgba(77,150,255,0.12); color: #4d96ff; }
        .role-hq { background: rgba(102,126,234,0.12); color: #667eea; }
        .role-department { background: rgba(0,220,130,0.12); color: #00a86b; }
        .role-team { background: rgba(77,150,255,0.12); color: #4d96ff; }

        .status-badge { display: inline-flex; align-items: center; gap: 6px; font-size: 0.8rem; font-weight: 500; white-space: nowrap; }
        .status-dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; }
        .status-active .status-dot { background: #00dc82; }
        .status-active { color: #00a86b; }
        .status-inactive .status-dot { background: #ff6b6b; }
        .status-inactive { color: #d32f2f; }
        .status-pending .status-dot { background: #ffd93d; }
        .status-pending { color: #b8860b; }
        .status-lowstock .status-dot { background: #ff9f43; }
        .status-lowstock { color: #e67e22; }
        .status-outofstock .status-dot { background: #ff6b6b; }
        .status-outofstock { color: #d32f2f; }
        .status-discontinued .status-dot { background: #6c757d; }
        .status-discontinued { color: #6c757d; }

        .progress-cell { display: inline-flex; align-items: center; gap: 8px; }
        .progress-bar-track { flex: 1; width: 80px; height: 6px; background: var(--border-color); border-radius: 3px; overflow: hidden; display: inline-block; vertical-align: middle; }
        .progress-bar-fill { height: 100%; border-radius: 3px; transition: width 0.5s ease; display: block; }
        .progress-low { background: #ff6b6b; }
        .progress-mid { background: #ffd93d; }
        .progress-high { background: #00dc82; }
        .progress-label { font-size: 0.75rem; color: var(--text-secondary); font-variant-numeric: tabular-nums; width: 32px; text-align: right; display: inline-block; }
        .date-cell { font-size: 0.8rem; color: var(--text-secondary); }
        .action-btn { background: none; border: none; cursor: pointer; font-size: 1rem; padding: 4px 6px; border-radius: 6px; transition: all 0.15s; }
        .action-btn:hover { background: rgba(0,0,0,0.05); transform: scale(1.15); }

        .datagrid-footer { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between; padding: 12px 16px; background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 0 0 10px 10px; border-top: none; }
        .footer-info { font-size: 0.8rem; color: var(--text-secondary); }
        .footer-right { display: flex; gap: 16px; align-items: center; }
        .page-size-selector { display: flex; align-items: center; gap: 6px; font-size: 0.8rem; color: var(--text-secondary); }
        .page-size-selector select { padding: 4px 8px; border: 1px solid var(--border-color); border-radius: 6px; background: var(--card-bg); color: var(--text-primary); font-size: 0.8rem; outline: none; }
        .pagination { display: flex; gap: 4px; }
        .page-btn { min-width: 32px; height: 32px; border: 1px solid var(--border-color); border-radius: 6px; background: var(--card-bg); color: var(--text-primary); font-size: 0.8rem; cursor: pointer; transition: all 0.15s; display: flex; align-items: center; justify-content: center; }
        .page-btn:hover { border-color: var(--accent); color: var(--accent); }
        .page-btn.active { background: var(--accent); color: white; border-color: var(--accent); }
        .page-btn:disabled { opacity: 0.3; cursor: not-allowed; }

        /* 2. Expandable */
        .expand-row-wrap { border-bottom: 1px solid var(--border-color); }
        .expand-row-main { display: grid; grid-template-columns: 40px 1.5fr 1.5fr 1fr 1fr 1fr; cursor: pointer; }
        .expand-row-main > span { padding: 10px; }
        .expand-detail { display: grid; grid-template-columns: 60px 1fr 180px; gap: 20px; padding: 16px 24px; animation: slideDown 0.2s ease; background: rgba(102,126,234,0.03); }
        @keyframes slideDown { from { opacity: 0; max-height: 0; } to { opacity: 1; max-height: 300px; } }
        .detail-avatar { width: 48px; height: 48px; border-radius: 50%; background: linear-gradient(135deg,#667eea,#764ba2); color: white; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.85rem; }
        .detail-fields { display: flex; flex-direction: column; gap: 8px; }
        .detail-field span { font-size: 0.7rem; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.5px; font-weight: 600; }
        .detail-field p { margin: 2px 0 0 0; color: var(--text-primary); font-size: 0.85rem; }
        .skill-chips { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 2px; }
        .skill-chip { font-size: 0.7rem; padding: 2px 10px; border-radius: 8px; font-weight: 500; }
        .detail-stats { display: flex; gap: 12px; align-items: center; }
        .detail-stat { text-align: center; padding: 8px 16px; background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 10px; }
        .ds-val { display: block; font-size: 1.3rem; font-weight: 700; color: var(--accent); }
        .ds-lbl { font-size: 0.65rem; color: var(--text-secondary); text-transform: uppercase; }

        /* 3. Inline Edit */
        .inline-input { padding: 4px 8px; border: 2px solid var(--accent); border-radius: 6px; background: var(--card-bg); color: var(--text-primary); font-size: 0.85rem; outline: none; width: 160px; }
        .inline-narrow { width: 80px; }
        .inline-select { padding: 4px 8px; border: 2px solid var(--accent); border-radius: 6px; background: var(--card-bg); color: var(--text-primary); font-size: 0.85rem; outline: none; }
        .tr-editing td { background: rgba(102,126,234,0.04); }
        .tr-editing td.td-data { background: rgba(102,126,234,0.04); }

        /* 4. Grouped */
        .group-label { font-size: 0.85rem; color: var(--text-secondary); }
        .group-block { border-bottom: 1px solid var(--border-color); }
        .tr-group-header { padding: 10px 16px; background: rgba(102,126,234,0.06); font-weight: 600; cursor: pointer; }
        .tr-group-header:hover { background: rgba(102,126,234,0.1); }
        .group-header-inner { display: flex; align-items: center; gap: 8px; }
        .group-caret { font-size: 0.7rem; flex-shrink: 0; }
        .group-summary { font-weight: 400; font-size: 0.8rem; color: var(--text-secondary); margin-left: 8px; }
        .group-toggle-btn { margin-left: auto; font-size: 0.75rem; padding: 4px 10px; }
        .group-row { display: grid; grid-template-columns: 1fr 1fr 1fr 1.5fr 1fr 1fr 1fr; }
        .group-row > span { padding: 10px; border-bottom: 1px solid var(--border-color); }
        .tr-group-footer { display: grid; grid-template-columns: 1fr 1fr 1fr 1.5fr 1fr 1fr 1fr; padding: 8px 10px; background: rgba(0,220,130,0.04); border-top: 2px solid var(--border-color); font-size: 0.85rem; }
        .tr-group-footer > span { padding: 10px; }
        .tr-grand-total { display: grid; grid-template-columns: 1fr 1fr 1fr 1.5fr 1fr 1fr 1fr; padding: 12px 10px; background: rgba(102,126,234,0.08); border-top: 2px solid var(--accent); }
        .tr-grand-total > span { padding: 10px; }

        /* 5. Tree */
        .tree-name-cell { display: flex; align-items: center; gap: 6px; white-space: nowrap; }
        .tree-toggle { font-size: 0.65rem; width: 16px; text-align: center; cursor: pointer; flex-shrink: 0; }
        .tree-icon { font-size: 1rem; flex-shrink: 0; }
        .tr-tree-parent td { font-weight: 600; }
        .tr-tree-parent:hover { background: rgba(102,126,234,0.06); }

        @media (max-width: 700px) {
          .datagrid-toolbar { flex-direction: column; align-items: stretch; }
          .toolbar-left, .toolbar-right { flex-wrap: wrap; }
          .search-input { width: 100%; }
          .datagrid-footer { flex-direction: column; align-items: stretch; }
          .footer-right { justify-content: space-between; }
          .expand-detail { grid-template-columns: 1fr; }
          .group-row { grid-template-columns: 1fr 1fr; }
        }
      `}</style>
    </div>
  )
}
