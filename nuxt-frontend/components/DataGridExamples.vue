<template>
  <div class="grids-container">
    <p class="section-desc">Five data grid patterns: Standard, Expandable, Inline Edit, Grouped, and Tree.</p>

    <!-- Sub-tab bar -->
    <nav class="grid-sub-tabs">
      <button v-for="g in gridTypes" :key="g.id" :class="['sub-tab', { active: activeGrid === g.id }]" @click="activeGrid = g.id">
        <span>{{ g.icon }}</span>
        <span>{{ g.label }}</span>
      </button>
    </nav>

    <!-- ==== 1. STANDARD GRID ==== -->
    <div v-if="activeGrid === 'standard'" class="grid-section">
      <div class="datagrid-toolbar">
        <div class="toolbar-left">
          <div class="search-wrapper">
            <span class="search-icon">🔍</span>
            <input v-model="stdSearch" type="text" class="search-input" placeholder="Search users..." />
            <button v-if="stdSearch" class="search-clear" @click="stdSearch = ''">✕</button>
          </div>
          <select v-model="stdRole" class="filter-select"><option value="">All Roles</option><option>Admin</option><option>Editor</option><option>Viewer</option></select>
          <select v-model="stdStatus" class="filter-select"><option value="">All Status</option><option>Active</option><option>Inactive</option><option>Pending</option></select>
        </div>
        <div class="toolbar-right">
          <span v-if="stdSelected.size" class="selection-info">{{ stdSelected.size }} selected</span>
          <button class="tb-btn" :disabled="!stdSelected.size" @click="stdSelected.clear()">Clear</button>
          <button class="tb-btn primary" @click="addStdRow">+ Add</button>
        </div>
      </div>
      <div class="datagrid-table-wrapper">
        <table class="datagrid-table">
          <thead>
            <tr>
              <th class="th-checkbox"><input type="checkbox" :checked="stdAllSelected" :indeterminate="stdSomeSelected && !stdAllSelected" @change="stdToggleAll" /></th>
              <th v-for="c in stdCols" :key="c.key" class="th-sortable" @click="stdSort(c.key)">
                <span class="th-content">{{ c.label }}<span v-if="stdSortKey===c.key" class="sort-indicator">{{ stdSortDir==='asc'?'▲':'▼' }}</span></span>
              </th>
              <th class="th-actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!stdPaged.length" class="tr-empty"><td :colspan="stdCols.length+2" class="td-empty"><div class="empty-state"><span class="empty-icon">📋</span><p>No users found.</p><button class="tb-btn primary" @click="stdSearch='';stdRole='';stdStatus=''">Reset</button></div></td></tr>
            <tr v-for="r in stdPaged" :key="r.id" :class="['tr-data', { 'tr-selected': stdSelected.has(r.id) }]" @click="stdToggle(r.id)">
              <td class="td-checkbox" @click.stop><input type="checkbox" :checked="stdSelected.has(r.id)" @change="stdToggle(r.id)" /></td>
              <td v-for="c in stdCols" :key="c.key" class="td-data">
                <span v-if="c.key==='role'" class="role-badge" :class="'role-'+r[c.key].toLowerCase()">{{ r[c.key] }}</span>
                <span v-else-if="c.key==='status'" class="status-badge" :class="'status-'+r[c.key].toLowerCase()"><span class="status-dot"></span>{{ r[c.key] }}</span>
                <span v-else-if="c.key==='joined'" class="date-cell">{{ fmtDate(r[c.key]) }}</span>
                <span v-else-if="c.key==='progress'"><span class="progress-cell"><span class="progress-bar-track"><span class="progress-bar-fill" :class="r[c.key]<30?'progress-low':r[c.key]<70?'progress-mid':'progress-high'" :style="{width:r[c.key]+'%'}"></span></span><span class="progress-label">{{r[c.key]}}%</span></span></span>
                <span v-else>{{ r[c.key] }}</span>
              </td>
              <td class="td-actions"><button class="action-btn" title="Delete" @click.stop="delStdRow(r.id)">🗑️</button></td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="datagrid-footer">
        <span class="footer-info">Showing {{ stdFrom }}-{{ stdTo }} of {{ stdFiltered.length }}</span>
        <div class="footer-right">
          <div class="page-size-selector"><label>Rows:</label><select v-model.number="stdSize"><option :value="5">5</option><option :value="10">10</option><option :value="20">20</option><option :value="50">50</option></select></div>
          <div class="pagination">
            <button class="page-btn" :disabled="stdPage<=1" @click="stdPage--">‹</button>
            <button v-for="p in stdPages" :key="p" :class="['page-btn',{active:p===stdPage}]" @click="stdPage=p">{{ p }}</button>
            <button class="page-btn" :disabled="stdPage>=stdTotalPages" @click="stdPage++">›</button>
          </div>
        </div>
      </div>
    </div>

    <!-- ==== 2. EXPANDABLE ROWS ==== -->
    <div v-if="activeGrid === 'expandable'" class="grid-section">
      <div class="datagrid-toolbar">
        <span class="toolbar-title">Click a row to expand details</span>
        <button class="tb-btn" @click="expAllExpanded = !expAllExpanded">{{ expAllExpanded ? 'Collapse All' : 'Expand All' }}</button>
      </div>
      <div class="datagrid-table-wrapper">
        <table class="datagrid-table">
          <thead><tr><th class="th-checkbox" style="width:40px"></th><th>Name</th><th>Email</th><th>Role</th><th>Department</th><th>Location</th></tr></thead>
          <tbody>
            <tr v-for="r in expData" :key="r.id" class="tr-data" @click="toggleExp(r.id)">
              <td class="td-checkbox">{{ expExpanded.has(r.id) ? '▼' : '▶' }}</td>
              <td class="td-data">{{ r.name }}</td>
              <td class="td-data">{{ r.email }}</td>
              <td class="td-data"><span class="role-badge" :class="'role-'+r.role.toLowerCase()">{{ r.role }}</span></td>
              <td class="td-data">{{ r.dept }}</td>
              <td class="td-data">{{ r.location }}</td>
            </tr>
            <tr v-for="r in expData.filter(e => expExpanded.has(e.id))" :key="'d'+r.id" class="tr-expand-row">
              <td :colspan="6">
                <div class="expand-detail">
                  <div class="detail-avatar">{{ r.name.split(' ').map(s=>s[0]).join('') }}</div>
                  <div class="detail-fields">
                    <div class="detail-field"><span>Bio</span><p>{{ r.bio }}</p></div>
                    <div class="detail-field"><span>Skills</span><div class="skill-chips"><span v-for="s in r.skills" :key="s" class="skill-chip" :style="{background: skillColor(s)}">{{ s }}</span></div></div>
                    <div class="detail-field"><span>Projects Completed</span><p>{{ r.projects }}</p></div>
                    <div class="detail-field"><span>Member Since</span><p>{{ fmtDate(r.joined) }}</p></div>
                  </div>
                  <div class="detail-stats">
                    <div class="detail-stat"><span class="ds-val">{{ r.projects }}</span><span class="ds-lbl">Projects</span></div>
                    <div class="detail-stat"><span class="ds-val">{{ r.skills.length }}</span><span class="ds-lbl">Skills</span></div>
                    <div class="detail-stat"><span class="ds-val">{{ r.rating }}/5</span><span class="ds-lbl">Rating</span></div>
                  </div>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ==== 3. INLINE EDIT ==== -->
    <div v-if="activeGrid === 'inlineedit'" class="grid-section">
      <div class="datagrid-toolbar">
        <span class="toolbar-title">Click any cell to edit inline — press Enter to save, Esc to cancel</span>
        <button class="tb-btn primary" @click="addInlineRow">+ Add Row</button>
      </div>
      <div class="datagrid-table-wrapper">
        <table class="datagrid-table">
          <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th class="th-actions">Actions</th></tr></thead>
          <tbody>
            <tr v-for="r in inlData" :key="r.id" :class="['tr-data', { 'tr-editing': inlEditing === r.id }]">
              <td class="td-data" @click="startEdit(r.id, 'name', r.name)" @blur="saveEdit(r.id, 'name', $event)" @keydown.enter="saveEdit(r.id, 'name', $event)" @keydown.escape="cancelEdit">
                <input v-if="inlEditing===r.id && inlField==='name'" v-model="inlValue" ref="editInput" class="inline-input" @blur="saveEditInline(r.id,'name')" @keydown.enter="saveEditInline(r.id,'name')" @keydown.escape="cancelEdit" />
                <span v-else>{{ r.name }}</span>
              </td>
              <td class="td-data" @click="startEditSel(r.id, 'category', r.category)">
                <select v-if="inlEditing===r.id && inlField==='category'" v-model="inlValue" class="inline-select" @change="saveEditInline(r.id,'category')" @blur="saveEditInline(r.id,'category')">
                  <option>Electronics</option><option>Clothing</option><option>Food</option><option>Books</option><option>Home</option>
                </select>
                <span v-else class="role-badge" :class="'role-'+r.category.toLowerCase()">{{ r.category }}</span>
              </td>
              <td class="td-data" @click="startEdit(r.id, 'price', r.price)">
                <input v-if="inlEditing===r.id && inlField==='price'" v-model.number="inlValue" type="number" step="0.01" class="inline-input inline-narrow" @blur="saveEditInline(r.id,'price')" @keydown.enter="saveEditInline(r.id,'price')" @keydown.escape="cancelEdit" />
                <span v-else>${{ r.price.toFixed(2) }}</span>
              </td>
              <td class="td-data" @click="startEdit(r.id, 'stock', r.stock)">
                <input v-if="inlEditing===r.id && inlField==='stock'" v-model.number="inlValue" type="number" class="inline-input inline-narrow" @blur="saveEditInline(r.id,'stock')" @keydown.enter="saveEditInline(r.id,'stock')" @keydown.escape="cancelEdit" />
                <span v-else>{{ r.stock }}</span>
              </td>
              <td class="td-data" @click="startEditSel(r.id, 'status', r.status)">
                <select v-if="inlEditing===r.id && inlField==='status'" v-model="inlValue" class="inline-select" @change="saveEditInline(r.id,'status')" @blur="saveEditInline(r.id,'status')">
                  <option>Active</option><option>Low Stock</option><option>Out of Stock</option><option>Discontinued</option>
                </select>
                <span v-else class="status-badge" :class="'status-'+r.status.toLowerCase().replace(' ','')"><span class="status-dot"></span>{{ r.status }}</span>
              </td>
              <td class="td-actions"><button class="action-btn" title="Delete" @click="inlData = inlData.filter(x=>x.id!==r.id)">🗑️</button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ==== 4. GROUPED GRID ==== -->
    <div v-if="activeGrid === 'grouped'" class="grid-section">
      <div class="datagrid-toolbar">
        <div class="toolbar-left">
          <label class="group-label">Group by:</label>
          <select v-model="grpBy" class="filter-select">
            <option value="region">Region</option>
            <option value="category">Category</option>
            <option value="quarter">Quarter</option>
          </select>
        </div>
        <div class="toolbar-right">
          <span class="footer-info">{{ grpData.length }} orders</span>
        </div>
      </div>
      <div class="datagrid-table-wrapper">
        <table class="datagrid-table">
          <thead><tr><th>Region</th><th>Category</th><th>Quarter</th><th>Product</th><th>Sales</th><th>Units</th><th>Profit</th></tr></thead>
          <tbody>
            <template v-for="g in groupedData" :key="g.key">
              <tr class="tr-group-header" @click="g.expanded = !g.expanded">
                <td :colspan="7">
                  <div class="group-header-inner">
                    <span class="group-caret">{{ g.expanded ? '▼' : '▶' }}</span>
                    <strong>{{ g.key }}</strong>
                    <span class="group-summary">{{ g.count }} orders · ${{ fmtNum(g.totalSales) }} · {{ g.totalUnits }} units</span>
                    <button class="tb-btn group-toggle-btn" @click.stop="g.expanded = !g.expanded">{{ g.expanded ? 'Collapse' : g.count+' items' }}</button>
                  </div>
                </td>
              </tr>
              <tr v-for="r in (g.expanded ? g.rows : [])" :key="r.id" class="tr-data">
                <td class="td-data">{{ r.region }}</td>
                <td class="td-data"><span class="role-badge" :class="'role-'+r.category.toLowerCase()">{{ r.category }}</span></td>
                <td class="td-data">{{ r.quarter }}</td>
                <td class="td-data">{{ r.product }}</td>
                <td class="td-data" style="font-weight:600;color:var(--accent)">${{ r.sales.toLocaleString() }}</td>
                <td class="td-data">{{ r.units }}</td>
                <td class="td-data" :style="{color: r.profit >= 0 ? '#00a86b' : '#d32f2f', fontWeight:600}">{{ r.profit >= 0 ? '+' : '' }}${{ r.profit.toLocaleString() }}</td>
              </tr>
              <tr v-if="g.expanded" class="tr-group-footer">
                <td :colspan="4" style="text-align:right;font-weight:600">Group totals:</td>
                <td style="font-weight:700;color:var(--accent)">${{ fmtNum(g.totalSales) }}</td>
                <td style="font-weight:600">{{ g.totalUnits }}</td>
                <td :style="{color: g.totalProfit >= 0 ? '#00a86b' : '#d32f2f', fontWeight:700}">{{ g.totalProfit >= 0 ? '+' : '' }}${{ fmtNum(g.totalProfit) }}</td>
              </tr>
            </template>
          </tbody>
          <tfoot>
            <tr class="tr-grand-total">
              <td colspan="4" style="text-align:right;font-weight:700;font-size:0.9rem">Grand Total:</td>
              <td style="font-weight:800;color:var(--accent);font-size:0.9rem">${{ fmtNum(grandTotal.sales) }}</td>
              <td style="font-weight:700;font-size:0.9rem">{{ grandTotal.units }}</td>
              <td :style="{color: grandTotal.profit >= 0 ? '#00a86b' : '#d32f2f', fontWeight:800, fontSize:'0.9rem'}">{{ grandTotal.profit >= 0 ? '+' : '' }}${{ fmtNum(grandTotal.profit) }}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>

    <!-- ==== 5. TREE GRID ==== -->
    <div v-if="activeGrid === 'tree'" class="grid-section">
      <div class="datagrid-toolbar">
        <span class="toolbar-title">Hierarchical organization tree — click to expand/collapse branches</span>
        <button class="tb-btn" @click="treeAllExpanded = !treeAllExpanded">{{ treeAllExpanded ? 'Collapse All' : 'Expand All' }}</button>
      </div>
      <div class="datagrid-table-wrapper">
        <table class="datagrid-table">
          <thead><tr><th style="min-width:280px">Name / Department</th><th>Type</th><th>Headcount</th><th>Budget</th><th>Status</th><th>Location</th></tr></thead>
          <tbody>
            <template v-for="node in treeFlat" :key="node.id">
              <tr v-if="node.visible" :class="['tr-data', { 'tr-tree-parent': node.children > 0 }]" :style="{ paddingLeft: 0 }" @click="toggleTreeNode(node.id)">
                <td class="td-data tree-name-cell" :style="{ paddingLeft: (node.depth * 24 + 12) + 'px' }">
                  <span class="tree-toggle">{{ node.children > 0 ? (treeExpanded.has(node.id) ? '▼' : '▶') : '　' }}</span>
                  <span class="tree-icon">{{ node.icon }}</span>
                  <span :class="{ 'tree-bold': node.children > 0 }">{{ node.name }}</span>
                </td>
                <td class="td-data"><span class="role-badge" :class="'role-'+node.type.toLowerCase()">{{ node.type }}</span></td>
                <td class="td-data">{{ node.headcount }}</td>
                <td class="td-data" style="font-weight:600">${{ node.budget.toLocaleString() }}</td>
                <td class="td-data"><span class="status-badge" :class="'status-'+node.status.toLowerCase()"><span class="status-dot"></span>{{ node.status }}</span></td>
                <td class="td-data date-cell">{{ node.location }}</td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, nextTick } from 'vue'

const gridTypes = [
  { id: 'standard', label: 'Standard', icon: '📋' },
  { id: 'expandable', label: 'Expandable', icon: '🔽' },
  { id: 'inlineedit', label: 'Inline Edit', icon: '✏️' },
  { id: 'grouped', label: 'Grouped', icon: '📊' },
  { id: 'tree', label: 'Tree Grid', icon: '🌳' },
]
const activeGrid = ref('standard')

// ===================== HELPERS =====================
const firstNames = ['Alice','Bob','Carol','Dave','Eve','Frank','Grace','Hank','Ivy','Jack','Kate','Leo','Mia','Noah','Olivia','Paul','Quinn','Rosa','Sam','Tina']
const lastNames = ['Smith','Johnson','Williams','Brown','Jones','Garcia','Miller','Davis','Rodriguez','Martinez','Hernandez','Lopez','Gonzalez','Wilson','Anderson','Thomas','Taylor','Moore','Jackson','Martin']
const roles = ['Admin','Editor','Viewer']
const statuses = ['Active','Active','Active','Active','Inactive','Pending']
function randomDate() { const s=new Date(2020,0,1).getTime(), e=new Date(2025,11,31).getTime(); return new Date(s+Math.random()*(e-s)).toISOString().split('T')[0] }
function fmtDate(d: string) { return new Date(d).toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'}) }
function fmtNum(n: number) { return n.toLocaleString() }
function rand(firstNames: string[], lastNames: string[]) { return firstNames[Math.floor(Math.random()*firstNames.length)]+' '+lastNames[Math.floor(Math.random()*lastNames.length)] }
function randEmail(name: string) { const p=name.toLowerCase().split(' '); return p[0]+'.'+p[1]+'@example.com' }

// ===================== 1. STANDARD =====================
interface StdUser { id: number; name: string; email: string; role: string; status: string; joined: string; progress: number }
const stdCols = [{key:'name',label:'Name'},{key:'email',label:'Email'},{key:'role',label:'Role'},{key:'status',label:'Status'},{key:'joined',label:'Joined'},{key:'progress',label:'Progress'}]
function genUsers(n: number): StdUser[] { return Array.from({length:n},(_,i)=>{const n=rand(firstNames,lastNames);return{id:i+1,name:n,email:randEmail(n),role:roles[Math.random()*roles.length|0],status:statuses[Math.random()*statuses.length|0],joined:randomDate(),progress:Math.random()*101|0}}) }
const stdUsers = ref<StdUser[]>(genUsers(87))
let stdNextId = 88
const stdSearch = ref(''), stdRole = ref(''), stdStatus = ref('')
const stdSortKey = ref('name'), stdSortDir = ref<'asc'|'desc'>('asc')
const stdSize = ref(10), stdPage = ref(1)
const stdSelected = reactive(new Set<number>())

function stdSort(k: string) { if(stdSortKey.value===k) stdSortDir.value=stdSortDir.value==='asc'?'desc':'asc'; else {stdSortKey.value=k;stdSortDir.value='asc'} }
const stdFiltered = computed(() => {
  let d = stdUsers.value
  if(stdSearch.value) {const q=stdSearch.value.toLowerCase(); d=d.filter(u=>u.name.toLowerCase().includes(q)||u.email.toLowerCase().includes(q))}
  if(stdRole.value) d=d.filter(u=>u.role===stdRole.value)
  if(stdStatus.value) d=d.filter(u=>u.status===stdStatus.value)
  return [...d].sort((a,b)=>{const av=a[stdSortKey.value as keyof StdUser] as string|number,bv=b[stdSortKey.value as keyof StdUser] as string|number;return typeof av==='string'?stdSortDir.value==='asc'?av.localeCompare(bv as string):(bv as string).localeCompare(av):stdSortDir.value==='asc'?av-bv:bv-av})
})
const stdTotalPages = computed(()=>Math.max(1,Math.ceil(stdFiltered.value.length/stdSize.value)))
const stdPaged = computed(()=>{const s=(stdPage.value-1)*stdSize.value;return stdFiltered.value.slice(s,s+stdSize.value)})
const stdFrom = computed(()=>stdFiltered.value.length?((stdPage.value-1)*stdSize.value+1):0)
const stdTo = computed(()=>Math.min(stdPage.value*stdSize.value,stdFiltered.value.length))
const stdPages = computed(()=>{const p=[];let s=Math.max(1,stdPage.value-2),e=Math.min(stdTotalPages.value,s+4);if(e-s<4)s=Math.max(1,e-4);for(let i=s;i<=e;i++)p.push(i);return p})
const stdAllSelected=computed(()=>stdPaged.value.length>0&&stdPaged.value.every(r=>stdSelected.has(r.id)))
const stdSomeSelected=computed(()=>stdPaged.value.some(r=>stdSelected.has(r.id)))
function stdToggleAll() {if(stdAllSelected.value) stdPaged.value.forEach(r=>stdSelected.delete(r.id));else stdPaged.value.forEach(r=>stdSelected.add(r.id))}
function stdToggle(id:number){if(stdSelected.has(id))stdSelected.delete(id);else stdSelected.add(id)}
watch([stdSearch,stdRole,stdStatus,stdSize],()=>stdPage.value=1)
function addStdRow(){const n=rand(firstNames,lastNames);stdUsers.value.unshift({id:stdNextId++,name:n,email:randEmail(n),role:roles[Math.random()*roles.length|0],status:statuses[Math.random()*statuses.length|0],joined:randomDate(),progress:Math.random()*101|0});stdPage.value=1}
function delStdRow(id:number){stdUsers.value=stdUsers.value.filter(u=>u.id!==id);stdSelected.delete(id)}

// ===================== 2. EXPANDABLE =====================
interface ExpUser {id:number;name:string;email:string;role:string;dept:string;location:string;bio:string;skills:string[];projects:number;rating:number;joined:string}
const depts = ['Engineering','Design','Marketing','Sales','Support']
const locs = ['San Francisco','New York','London','Berlin','Tokyo','Singapore']
const skillPool = ['Vue.js','React','TypeScript','Node.js','Python','Docker','Kubernetes','AWS','Figma','UI/UX','Go','Rust','PostgreSQL','MongoDB','Redis']
const bios = ['Passionate about building great user experiences.','Full-stack developer with 8 years of experience.','Design-first thinker who codes.','Results-driven team player.','Always learning new technologies.']
function genExpUsers(n:number):ExpUser[]{return Array.from({length:n},(_,i)=>{const n=rand(firstNames,lastNames);const k=Math.floor(Math.random()*4)+2;const skills:string[]=[];for(let j=0;j<k;j++){const s=skillPool[Math.random()*skillPool.length|0];if(!skills.includes(s))skills.push(s)}return{id:i+1,name:n,email:randEmail(n),role:roles[Math.random()*roles.length|0],dept:depts[Math.random()*depts.length|0],location:locs[Math.random()*locs.length|0],bio:bios[Math.random()*bios.length|0],skills,projects:Math.random()*30|0,rating:+(3+Math.random()*2).toFixed(1),joined:randomDate()}})}
const expData = ref<ExpUser[]>(genExpUsers(12))
const expExpanded = reactive(new Set<number>())
const expAllExpanded = ref(false)
watch(expAllExpanded, v => { expExpanded.clear(); if(v) expData.value.forEach(r => expExpanded.add(r.id)) })
function toggleExp(id:number){if(expExpanded.has(id))expExpanded.delete(id);else expExpanded.add(id)}
function skillColor(s:string){const c=['#667eea','#00dc82','#ff6b6b','#ffd93d','#764ba2','#4d96ff','#ff9f43','#1dd1a1'];return c[s.length%c.length]+'22'}

// ===================== 3. INLINE EDIT =====================
const categories = ['Electronics','Clothing','Food','Books','Home']
const prodStatuses = ['Active','Low Stock','Out of Stock','Discontinued']
const products = ['Wireless Mouse','USB-C Hub','Mechanical Keyboard','Bluetooth Speaker','Laptop Stand','Canvas Backpack','Cotton T-Shirt','Denim Jacket','Running Shoes','Wool Scarf','Organic Green Tea','Dark Chocolate','Mixed Nuts','Protein Bar','Olive Oil','The Art of Coding','Data Structures','Design Patterns','Clean Code','JavaScript Guide','LED Desk Lamp','Throw Pillow','Wall Clock','Plant Pot','Scented Candle']
interface InlItem {id:number;name:string;category:string;price:number;stock:number;status:string}
function genInlData():InlItem[]{const used=new Set<string>();const data:InlItem[]=[];let attempts=0;while(data.length<12&&attempts<100){const p=products[Math.random()*products.length|0];if(!used.has(p)){used.add(p);data.push({id:data.length+1,name:p,category:categories[Math.random()*categories.length|0],price:+(5+Math.random()*295).toFixed(2),stock:Math.random()*200|0,status:prodStatuses[Math.random()*prodStatuses.length|0]})}attempts++}return data}
const inlData = ref<InlItem[]>(genInlData())
let inlNextId = 13
const inlEditing = ref<number|null>(null), inlField = ref(''), inlValue = ref<any>('')
const editInput = ref<HTMLInputElement|null>(null)
function startEdit(id:number,field:string,val:any){inlEditing.value=id;inlField.value=field;inlValue.value=val;nextTick(()=>editInput.value?.focus())}
function startEditSel(id:number,field:string,val:any){inlEditing.value=id;inlField.value=field;inlValue.value=val}
function saveEditInline(id:number,field:string){const item=inlData.value.find(x=>x.id===id);if(item){(item as any)[field]=inlValue.value}inlEditing.value=null}
function cancelEdit(){inlEditing.value=null}
// These are for the @blur/@keydown handlers on the template (not used, handled by v-model)
function saveEdit(id:number,field:string,e:FocusEvent|KeyboardEvent){}
function addInlineRow(){inlNextId++;const p=products[Math.random()*products.length|0];inlData.value.unshift({id:inlNextId,name:p,category:categories[Math.random()*categories.length|0],price:+(5+Math.random()*295).toFixed(2),stock:Math.random()*200|0,status:prodStatuses[Math.random()*prodStatuses.length|0]})}

// ===================== 4. GROUPED =====================
const regions = ['North America','Europe','Asia Pacific','Latin America']
const quarters = ['Q1 2025','Q2 2025','Q3 2025','Q4 2025']
const prodNames = ['Cloud Storage License','Analytics Dashboard','API Gateway','CDN Bandwidth','Database Instance','AI Model API','Email Service','Compute Hours']
function genOrders(n:number){return Array.from({length:n},(_,i)=>({id:i+1,region:regions[Math.random()*regions.length|0],category:categories[Math.random()*categories.length|0],quarter:quarters[Math.random()*quarters.length|0],product:prodNames[Math.random()*prodNames.length|0],sales:+(500+Math.random()*15000).toFixed(2),units:Math.random()*200+10|0,profit:+-2000+Math.random()*8000|0}))}
const grpData = ref(genOrders(48))
const grpBy = ref('region')

interface Group {key:string;count:number;totalSales:number;totalUnits:number;totalProfit:number;rows:typeof grpData.value;expanded:boolean}
const groupedData = computed(() => {
  const groups = new Map<string,typeof grpData.value>()
  grpData.value.forEach(r => {const k=(r as any)[grpBy.value];if(!groups.has(k))groups.set(k,[]);groups.get(k)!.push(r)})
  return Array.from(groups.entries()).map(([key,rows]):Group=>({key,count:rows.length,totalSales:+rows.reduce((s,r)=>s+r.sales,0).toFixed(2),totalUnits:rows.reduce((s,r)=>s+r.units,0),totalProfit:rows.reduce((s,r)=>s+r.profit,0),rows,expanded:true}))
})
const grandTotal = computed(() => ({sales:+grpData.value.reduce((s,r)=>s+r.sales,0).toFixed(2),units:grpData.value.reduce((s,r)=>s+r.units,0),profit:grpData.value.reduce((s,r)=>s+r.profit,0)}))

// ===================== 5. TREE =====================
interface TreeNode {id:string;name:string;icon:string;type:string;headcount:number;budget:number;status:string;location:string;children:TreeNode[];depth:number;visible:boolean;_children:number}
function buildTree(): TreeNode {
  return {id:'root',name:'Acme Corp',icon:'🏢',type:'HQ',headcount:0,budget:0,status:'Active',location:'San Francisco',depth:0,visible:true,_children:0,children:[
    {id:'eng',name:'Engineering',icon:'⚙️',type:'Department',headcount:0,budget:0,status:'Active',location:'SF',depth:1,visible:true,_children:0,children:[
      {id:'frontend',name:'Frontend',icon:'🎨',type:'Team',headcount:12,budget:2400000,status:'Active',location:'SF',depth:2,visible:true,_children:0,children:[]},
      {id:'backend',name:'Backend',icon:'🖥️',type:'Team',headcount:18,budget:3600000,status:'Active',location:'SF',depth:2,visible:true,_children:0,children:[]},
      {id:'devops',name:'DevOps',icon:'☁️',type:'Team',headcount:8,budget:1600000,status:'Active',location:'Remote',depth:2,visible:true,_children:0,children:[]},
      {id:'qa',name:'QA',icon:'🔍',type:'Team',headcount:6,budget:900000,status:'Active',location:'SF',depth:2,visible:true,_children:0,children:[]},
    ]},
    {id:'design',name:'Design',icon:'🎯',type:'Department',headcount:0,budget:0,status:'Active',location:'NYC',depth:1,visible:true,_children:0,children:[
      {id:'ux',name:'UX Research',icon:'🧪',type:'Team',headcount:5,budget:750000,status:'Active',location:'NYC',depth:2,visible:true,_children:0,children:[]},
      {id:'product-design',name:'Product Design',icon:'✨',type:'Team',headcount:9,budget:1350000,status:'Active',location:'NYC',depth:2,visible:true,_children:0,children:[]},
      {id:'brand',name:'Brand & Marketing',icon:'📣',type:'Team',headcount:4,budget:800000,status:'Active',location:'London',depth:2,visible:true,_children:0,children:[]},
    ]},
    {id:'sales',name:'Sales & Marketing',icon:'📈',type:'Department',headcount:0,budget:0,status:'Active',location:'London',depth:1,visible:true,_children:0,children:[
      {id:'enterprise',name:'Enterprise Sales',icon:'💼',type:'Team',headcount:14,budget:2800000,status:'Active',location:'London',depth:2,visible:true,_children:0,children:[]},
      {id:'sdr',name:'SDR Team',icon:'📞',type:'Team',headcount:8,budget:1200000,status:'Active',location:'Berlin',depth:2,visible:true,_children:0,children:[]},
      {id:'marketing',name:'Digital Marketing',icon:'📱',type:'Team',headcount:7,budget:2100000,status:'Active',location:'London',depth:2,visible:true,_children:0,children:[]},
      {id:'content',name:'Content',icon:'✍️',type:'Team',headcount:3,budget:450000,status:'Pending',location:'Remote',depth:2,visible:true,_children:0,children:[]},
    ]},
    {id:'ops',name:'Operations',icon:'🔧',type:'Department',headcount:0,budget:0,status:'Active',location:'Tokyo',depth:1,visible:true,_children:0,children:[
      {id:'hr',name:'HR',icon:'👥',type:'Team',headcount:6,budget:900000,status:'Active',location:'Tokyo',depth:2,visible:true,_children:0,children:[]},
      {id:'finance',name:'Finance',icon:'💰',type:'Team',headcount:5,budget:750000,status:'Active',location:'Tokyo',depth:2,visible:true,_children:0,children:[]},
      {id:'legal',name:'Legal',icon:'⚖️',type:'Team',headcount:3,budget:600000,status:'Active',location:'Singapore',depth:2,visible:true,_children:0,children:[]},
    ]},
  ]}
}
const tree = ref(buildTree())
const treeExpanded = reactive(new Set<string>(['eng','design','sales','ops']))
const treeAllExpanded = ref(false)
watch(treeAllExpanded, v => { treeExpanded.clear(); if(v) addAllTreeIds(tree.value) })
function addAllTreeIds(node: TreeNode) { if(node.children.length){treeExpanded.add(node.id);node.children.forEach(addAllTreeIds)} }
function toggleTreeNode(id: string) { if(treeExpanded.has(id)) treeExpanded.delete(id); else treeExpanded.add(id) }
const treeFlat = computed(() => { const r: (TreeNode&{visible:boolean})[]=[]; function walk(n:TreeNode,parentVisible:boolean){const visible=parentVisible&&n.visible;r.push({...n,visible});if(visible&&treeExpanded.has(n.id))n.children.forEach(c=>walk(c,true))} walk(tree.value,true); return r })
</script>

<style scoped>
.section-desc { color: var(--text-secondary); font-size: 0.9rem; margin: 0 0 16px 0; }

/* Sub-tabs */
.grid-sub-tabs { display: flex; gap: 6px; margin-bottom: 16px; flex-wrap: wrap; }
.sub-tab { display: flex; align-items: center; gap: 6px; padding: 8px 16px; background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 8px; cursor: pointer; font-size: 0.85rem; color: var(--text-secondary); transition: all 0.2s; }
.sub-tab:hover { border-color: var(--accent); color: var(--accent); }
.sub-tab.active { background: var(--accent); color: white; border-color: var(--accent); }
.grid-section { animation: fadeIn 0.25s ease; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }

/* Shared grid styles */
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
.datagrid-table td { padding: 10px; border-bottom: 1px solid var(--border-color); color: var(--text-primary); }
.tr-data { transition: background 0.15s; cursor: pointer; }
.tr-data:hover { background: rgba(102,126,234,0.04); }
.tr-selected { background: rgba(102,126,234,0.08) !important; }
.tr-empty:hover { background: transparent; }
.tr-empty td { text-align: center; padding: 48px 20px !important; }
.empty-state { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.empty-icon { font-size: 3rem; }
.empty-state p { margin: 0; color: var(--text-secondary); }
.role-badge { font-size: 0.75rem; padding: 2px 10px; border-radius: 10px; font-weight: 600; display: inline-block; }
.role-admin { background: rgba(102,126,234,0.12); color: #667eea; }
.role-editor { background: rgba(0,220,130,0.12); color: #00a86b; }
.role-viewer { background: rgba(255,217,61,0.15); color: #b8860b; }
.role-electronics { background: rgba(102,126,234,0.12); color: #667eea; }
.role-clothing { background: rgba(0,220,130,0.12); color: #00a86b; }
.role-food { background: rgba(255,217,61,0.15); color: #b8860b; }
.role-books { background: rgba(255,107,107,0.1); color: #d32f2f; }
.role-home { background: rgba(77,150,255,0.12); color: #4d96ff; }
.status-badge { display: inline-flex; align-items: center; gap: 6px; font-size: 0.8rem; font-weight: 500; }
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
.progress-cell { display: flex; align-items: center; gap: 8px; }
.progress-bar-track { flex: 1; max-width: 120px; height: 6px; background: var(--border-color); border-radius: 3px; overflow: hidden; }
.progress-bar-fill { height: 100%; border-radius: 3px; transition: width 0.5s ease; }
.progress-low { background: #ff6b6b; }
.progress-mid { background: #ffd93d; }
.progress-high { background: #00dc82; }
.progress-label { font-size: 0.75rem; color: var(--text-secondary); font-variant-numeric: tabular-nums; width: 32px; text-align: right; }
.date-cell { font-size: 0.8rem; color: var(--text-secondary); }
.td-actions { text-align: center; white-space: nowrap; }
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
.tr-expand-row td { padding: 0 !important; background: rgba(102,126,234,0.03); }
.expand-detail { display: grid; grid-template-columns: 60px 1fr 180px; gap: 20px; padding: 16px 24px; animation: slideDown 0.2s ease; }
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

/* 4. Grouped */
.group-label { font-size: 0.85rem; color: var(--text-secondary); }
.tr-group-header td { padding: 10px 16px; background: rgba(102,126,234,0.06); font-weight: 600; cursor: pointer; border-bottom: 1px solid var(--border-color); }
.tr-group-header:hover td { background: rgba(102,126,234,0.1); }
.group-header-inner { display: flex; align-items: center; gap: 8px; }
.group-caret { font-size: 0.7rem; flex-shrink: 0; }
.group-summary { font-weight: 400; font-size: 0.8rem; color: var(--text-secondary); margin-left: 8px; }
.group-toggle-btn { margin-left: auto; font-size: 0.75rem; padding: 4px 10px; }
.tr-group-footer td { padding: 8px 10px; background: rgba(0,220,130,0.04); font-size: 0.85rem; border-top: 2px solid var(--border-color); }
.tr-grand-total td { padding: 12px 10px; background: rgba(102,126,234,0.08); border-top: 2px solid var(--accent); }

/* 5. Tree */
.tree-name-cell { display: flex; align-items: center; gap: 6px; white-space: nowrap; }
.tree-toggle { font-size: 0.65rem; width: 16px; text-align: center; cursor: pointer; flex-shrink: 0; }
.tree-icon { font-size: 1rem; flex-shrink: 0; }
.tree-bold { font-weight: 700; }
.tr-tree-parent td { font-weight: 600; }
.tr-tree-parent:hover td { background: rgba(102,126,234,0.06); }

@media (max-width: 700px) {
  .datagrid-toolbar { flex-direction: column; align-items: stretch; }
  .toolbar-left, .toolbar-right { flex-wrap: wrap; }
  .search-input { width: 100%; }
  .datagrid-footer { flex-direction: column; align-items: stretch; }
  .footer-right { justify-content: space-between; }
  .expand-detail { grid-template-columns: 1fr; }
}
</style>
