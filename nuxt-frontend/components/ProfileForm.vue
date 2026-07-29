<template>
  <div class="profile-form">
    <p class="section-desc">A profile form with reactive validation, character counters, and live preview.</p>

    <div class="form-preview-layout">
      <form class="form-fields" @submit.prevent="submitProfile">
        <div class="field">
          <label>
            Full Name
            <span class="char-count">{{ profile.fullName.length }}/50</span>
          </label>
          <input
            v-model="profile.fullName"
            maxlength="50"
            :class="{ invalid: errors.fullName }"
            placeholder="John Doe"
          />
          <span v-if="errors.fullName" class="field-error">{{ errors.fullName }}</span>
        </div>

        <div class="field">
          <label>Email</label>
          <input
            v-model="profile.email"
            type="email"
            :class="{ invalid: errors.email }"
            placeholder="john@example.com"
          />
          <span v-if="errors.email" class="field-error">{{ errors.email }}</span>
        </div>

        <div class="field">
          <label>Bio</label>
          <textarea
            v-model="profile.bio"
            maxlength="200"
            rows="3"
            :class="{ invalid: errors.bio }"
            placeholder="Tell us about yourself..."
          ></textarea>
          <div class="field-footer">
            <span v-if="errors.bio" class="field-error">{{ errors.bio }}</span>
            <span class="char-count" :class="{ warn: profile.bio.length > 180 }">
              {{ profile.bio.length }}/200
            </span>
          </div>
        </div>

        <div class="field">
          <label>Role</label>
          <select v-model="profile.role">
            <option value="">Select a role...</option>
            <option value="developer">Developer</option>
            <option value="designer">Designer</option>
            <option value="manager">Manager</option>
            <option value="other">Other</option>
          </select>
          <span v-if="errors.role" class="field-error">{{ errors.role }}</span>
        </div>

        <div class="field">
          <label>Skills</label>
          <div class="skills-input">
            <input
              v-model="skillInput"
              placeholder="Type and press Enter..."
              @keydown.enter.prevent="addSkill"
            />
            <button type="button" class="add-skill-btn" @click="addSkill">Add</button>
          </div>
          <div class="skill-tags">
            <TransitionGroup name="skill">
              <span
                v-for="skill in profile.skills"
                :key="skill"
                class="skill-tag"
                @click="removeSkill(skill)"
              >
                {{ skill }} ✕
              </span>
            </TransitionGroup>
          </div>
        </div>

        <div class="field checkbox-field">
          <label class="checkbox-label">
            <input type="checkbox" v-model="profile.accepted" />
            <span class="checkmark"></span>
            I accept the terms and conditions
          </label>
          <span v-if="errors.accepted" class="field-error">{{ errors.accepted }}</span>
        </div>

        <button type="submit" class="submit-btn" :disabled="submitting">
          {{ submitting ? 'Saving...' : 'Save Profile' }}
        </button>
      </form>

      <div class="live-preview">
        <h4>Live Preview</h4>
        <div class="preview-card">
          <div class="preview-avatar">{{ avatarLetter }}</div>
          <div class="preview-info">
            <span class="preview-name">{{ profile.fullName || 'Your Name' }}</span>
            <span class="preview-email">{{ profile.email || 'email@example.com' }}</span>
            <span class="preview-role">{{ roleLabel }}</span>
          </div>
          <p class="preview-bio">{{ profile.bio || 'Your bio will appear here...' }}</p>
          <div v-if="profile.skills.length > 0" class="preview-skills">
            <span v-for="s in profile.skills" :key="s" class="preview-skill">{{ s }}</span>
          </div>
        </div>
      </div>
    </div>

    <Transition name="submitted">
      <div v-if="submitted" class="submitted-msg">
        <span class="submitted-icon">✅</span>
        <div>
          <strong>Profile saved!</strong>
          <p>{{ profile.fullName }} · {{ profile.role ? roleLabel : 'No role' }} · {{ profile.skills.length }} skills</p>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{ log: [text: string] }>()

const profile = reactive({
  fullName: '',
  email: '',
  bio: '',
  role: '',
  skills: [] as string[],
  accepted: false,
})

const errors = reactive({
  fullName: '',
  email: '',
  bio: '',
  role: '',
  accepted: '',
})

const skillInput = ref('')
const submitting = ref(false)
const submitted = ref(false)

const roleLabel = computed(() => {
  const labels: Record<string, string> = {
    developer: '💻 Developer',
    designer: '🎨 Designer',
    manager: '📋 Manager',
    other: '🔹 Other',
  }
  return labels[profile.role] || 'Not set'
})

const avatarLetter = computed(() => profile.fullName.charAt(0).toUpperCase() || '?')

function addSkill() {
  const s = skillInput.value.trim()
  if (s && !profile.skills.includes(s)) {
    profile.skills.push(s)
    emit('log', `Added skill: "${s}"`)
  }
  skillInput.value = ''
}

function removeSkill(skill: string) {
  profile.skills = profile.skills.filter(s => s !== skill)
  emit('log', `Removed skill: "${skill}"`)
}

function validate(): boolean {
  let valid = true

  if (!profile.fullName.trim()) {
    errors.fullName = 'Name is required'
    valid = false
  } else if (profile.fullName.trim().length < 2) {
    errors.fullName = 'Name must be at least 2 characters'
    valid = false
  } else {
    errors.fullName = ''
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!profile.email.trim()) {
    errors.email = 'Email is required'
    valid = false
  } else if (!emailRegex.test(profile.email)) {
    errors.email = 'Invalid email format'
    valid = false
  } else {
    errors.email = ''
  }

  if (!profile.bio.trim()) {
    errors.bio = 'Bio is required'
    valid = false
  } else if (profile.bio.trim().length < 10) {
    errors.bio = 'Bio must be at least 10 characters'
    valid = false
  } else {
    errors.bio = ''
  }

  if (!profile.role) {
    errors.role = 'Please select a role'
    valid = false
  } else {
    errors.role = ''
  }

  if (!profile.accepted) {
    errors.accepted = 'You must accept the terms'
    valid = false
  } else {
    errors.accepted = ''
  }

  return valid
}

function submitProfile() {
  if (!validate()) {
    emit('log', 'Profile form validation failed')
    return
  }

  submitting.value = true
  emit('log', `Profile submitted for ${profile.fullName}`)

  // Simulate API call
  setTimeout(() => {
    submitting.value = false
    submitted.value = true
    setTimeout(() => { submitted.value = false }, 3000)
  }, 800)
}
</script>

<style scoped>
.profile-form { display: flex; flex-direction: column; gap: 20px; }

.section-desc { color: var(--text-secondary); font-size: 0.9rem; margin: 0; }

.form-preview-layout {
  display: grid; grid-template-columns: 1fr 1fr; gap: 24px;
}
@media (max-width: 768px) { .form-preview-layout { grid-template-columns: 1fr; } }

.form-fields { display: flex; flex-direction: column; gap: 16px; }

.field { display: flex; flex-direction: column; gap: 4px; }
.field label {
  font-size: 0.85rem; font-weight: 600; color: var(--text-primary);
  display: flex; justify-content: space-between; align-items: center;
}

.field input, .field textarea, .field select {
  padding: 10px 12px; border: 1px solid var(--border-color);
  border-radius: 8px; background: var(--input-bg); color: var(--text-primary);
  font-size: 0.9rem; outline: none; transition: border-color 0.2s;
}
.field input:focus, .field textarea:focus, .field select:focus { border-color: var(--accent); }
.field input.invalid, .field textarea.invalid { border-color: #d32f2f; }

.char-count { font-size: 0.75rem; color: #bbb; font-weight: normal; }
.char-count.warn { color: #ff9800; }

.field-error { font-size: 0.78rem; color: #d32f2f; }
.field-footer { display: flex; justify-content: space-between; align-items: center; }

.skills-input { display: flex; gap: 8px; }
.skills-input input { flex: 1; padding: 10px 12px; border: 1px solid var(--border-color);
  border-radius: 8px; background: var(--input-bg); color: var(--text-primary);
  font-size: 0.9rem; outline: none; }
.skills-input input:focus { border-color: var(--accent); }

.add-skill-btn {
  padding: 8px 16px; font-size: 0.8rem;
  background: var(--accent); color: white; border: none; border-radius: 6px; cursor: pointer;
}

.skill-tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px; }
.skill-tag {
  padding: 4px 10px; font-size: 0.8rem; cursor: pointer;
  background: rgba(102, 126, 234, 0.1); color: var(--accent);
  border: 1px solid rgba(102, 126, 234, 0.3); border-radius: 14px;
  transition: all 0.2s;
}
.skill-tag:hover { background: rgba(211, 47, 47, 0.1); color: #d32f2f; border-color: #d32f2f; }

.checkbox-field { flex-direction: row; align-items: center; gap: 8px; flex-wrap: wrap; }

.checkbox-label {
  display: flex; align-items: center; gap: 10px; cursor: pointer;
  font-size: 0.85rem !important; font-weight: normal !important;
}
.checkbox-label input { position: absolute; opacity: 0; }
.checkmark {
  width: 20px; height: 20px; border: 2px solid var(--border-color);
  border-radius: 4px; display: flex; align-items: center;
  justify-content: center; transition: all 0.2s;
}
.checkbox-label input:checked ~ .checkmark { background: var(--accent); border-color: var(--accent); }
.checkbox-label input:checked ~ .checkmark:after {
  content: '✓'; color: white; font-size: 0.7rem; font-weight: bold;
}

.submit-btn {
  padding: 14px; font-size: 1rem; font-weight: 600;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white; border: none; border-radius: 10px; cursor: pointer;
  transition: all 0.2s;
}
.submit-btn:hover { filter: brightness(1.1); transform: translateY(-1px); }
.submit-btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }

/* Live Preview */
.live-preview h4 { margin: 0 0 12px 0; color: var(--text-primary); font-size: 0.9rem; }
.preview-card {
  padding: 24px; background: var(--card-bg);
  border: 1px solid var(--border-color); border-radius: 12px;
  display: flex; flex-direction: column; align-items: center; gap: 12px;
  text-align: center;
}
.preview-avatar {
  width: 64px; height: 64px; border-radius: 50%;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white; display: flex; align-items: center;
  justify-content: center; font-size: 1.5rem; font-weight: bold;
}
.preview-info { display: flex; flex-direction: column; gap: 2px; }
.preview-name { font-weight: 700; color: var(--text-primary); font-size: 1rem; }
.preview-email { color: var(--text-secondary); font-size: 0.8rem; }
.preview-role { color: var(--accent); font-size: 0.85rem; margin-top: 4px; }
.preview-bio { color: var(--text-secondary); font-size: 0.85rem; line-height: 1.4; margin: 0; }
.preview-skills { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; }
.preview-skill {
  padding: 4px 10px; font-size: 0.75rem;
  background: rgba(0, 220, 130, 0.1); color: #00a86b;
  border-radius: 12px;
}

.submitted-msg {
  display: flex; align-items: center; gap: 12px;
  padding: 16px;
  background: rgba(0, 220, 130, 0.1); color: #00a86b;
  border: 1px solid rgba(0, 220, 130, 0.3); border-radius: 8px;
  font-weight: 500;
}
.submitted-icon { font-size: 1.5rem; flex-shrink: 0; }
.submitted-msg strong { display: block; margin-bottom: 2px; }
.submitted-msg p { margin: 0; font-size: 0.8rem; opacity: 0.8; font-weight: normal; }

.submitted-enter-active { animation: fadeIn 0.3s ease; }
.submitted-leave-active { animation: fadeIn 0.3s ease reverse; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }

.skill-enter-active { animation: popIn 0.2s ease; }
.skill-leave-active { animation: popIn 0.2s ease reverse; }
@keyframes popIn { from { opacity: 0; transform: scale(0.8); } to { opacity: 1; transform: scale(1); } }
</style>
