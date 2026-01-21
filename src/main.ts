import './style.css'
import { GameEngine } from './GameEngine'
import type { Choice } from './GameEngine'

const engine = new GameEngine()

const storyText = document.querySelector<HTMLDivElement>('#story-text')!
const choicesContainer = document.querySelector<HTMLDivElement>('#choices')!
const startButton = document.querySelector<HTMLButtonElement>('#start-btn')!
const debugVars = document.querySelector<HTMLDivElement>('#debug-vars')!

let pendingVarChange: { name: string; oldValue: number; newValue: number } | null = null

function displayText(content: string) {
  const p = document.createElement('p')
  p.textContent = content

  // Afficher le changement de variable si présent
  if (pendingVarChange) {
    const badge = document.createElement('span')
    const diff = pendingVarChange.newValue - pendingVarChange.oldValue
    badge.className = `var-change ${diff > 0 ? 'positive' : 'negative'}`
    badge.textContent = ` [${pendingVarChange.name}: ${diff > 0 ? '+' : ''}${diff}]`
    p.appendChild(badge)
    pendingVarChange = null
  }

  storyText.appendChild(p)
  storyText.scrollTop = storyText.scrollHeight
}

function displayChoices(choices: Choice[]) {
  choicesContainer.innerHTML = ''
  choices.forEach(choice => {
    const btn = document.createElement('button')
    btn.textContent = choice.text
    btn.addEventListener('click', () => engine.selectChoice(choice.index))
    choicesContainer.appendChild(btn)
  })
}

function displayEnd() {
  choicesContainer.innerHTML = ''
  const endMsg = document.createElement('p')
  endMsg.textContent = '-- Fin --'
  endMsg.className = 'end-message'
  storyText.appendChild(endMsg)
}

function updateDebugPanel() {
  const vars = engine.getVariables()
  debugVars.innerHTML = ''

  for (const [name, value] of Object.entries(vars)) {
    const row = document.createElement('div')
    row.className = 'debug-var'

    const nameSpan = document.createElement('span')
    nameSpan.className = 'debug-var-name'
    nameSpan.textContent = name

    const valueSpan = document.createElement('span')
    valueSpan.className = 'debug-var-value'
    valueSpan.textContent = String(value)
    valueSpan.id = `debug-${name}`

    const controls = document.createElement('div')
    controls.className = 'debug-var-controls'

    if (typeof value === 'number') {
      const minusBtn = document.createElement('button')
      minusBtn.textContent = '-'
      minusBtn.addEventListener('click', () => {
        const current = engine.getVariable(name) as number
        engine.setVariable(name, current - 1)
        updateDebugPanel()
      })

      const plusBtn = document.createElement('button')
      plusBtn.textContent = '+'
      plusBtn.addEventListener('click', () => {
        const current = engine.getVariable(name) as number
        engine.setVariable(name, current + 1)
        updateDebugPanel()
      })

      controls.appendChild(minusBtn)
      controls.appendChild(plusBtn)
    }

    row.appendChild(nameSpan)
    row.appendChild(valueSpan)
    row.appendChild(controls)
    debugVars.appendChild(row)
  }
}

async function runStory() {
  for await (const segment of engine.play()) {
    updateDebugPanel()
    switch (segment.type) {
      case 'text':
        displayText(segment.content)
        break
      case 'choices':
        displayChoices(segment.choices)
        break
      case 'end':
        displayEnd()
        break
    }
  }
}

async function startGame() {
  try {
    await engine.load('/story.txt')
    engine.trackVariables(['confiance'])
    startButton.style.display = 'none'
    storyText.innerHTML = ''
    updateDebugPanel()
    runStory()
  } catch (error) {
    console.error('Error loading story:', error)
    storyText.innerHTML = '<p class="error">Erreur lors du chargement de l\'histoire.</p>'
  }
}

startButton.addEventListener('click', startGame)
