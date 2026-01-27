import { Story } from 'inkjs'

export interface Choice {
  text: string
  index: number
}

export type StorySegment =
  | { type: 'text'; content: string }
  | { type: 'choices'; choices: Choice[] }
  | { type: 'end' }

export class GameEngine {
  private story: Story | null = null
  private choiceResolver: ((index: number) => void) | null = null
  private trackedVariables: string[] = []

  async load(url: string): Promise<void> {
    const response = await fetch(url)
    if (!response.ok) {
      throw new Error(`Failed to load story: ${response.statusText}`)
    }
    console.log("louis", response)
    const jsonString = await response.json()
    this.story = new Story(jsonString)
  }

  private sleep(ms: number) {
    return new Promise(res => setTimeout(res, ms))
  }

  async *play(): AsyncGenerator<StorySegment> {
    if (!this.story) {
      throw new Error('No story loaded. Call load() first.')
    }

    this.story.ResetState()

    while (true) {
      const animTime = 1000;
      await this.sleep(animTime);
      while (this.story.canContinue) {
        const text = this.story.Continue()

        this.evalCard(this.story);

        if (text?.trim()) {
          yield { type: 'text', content: text.trim() }
        }

      }

      if (this.story.currentChoices.length > 0) {
        const choices: Choice[] = this.story.currentChoices.map((choice, index) => ({
          text: choice.text,
          index
        }))

        const promise = new Promise<number>(resolve => {
          this.choiceResolver = resolve
        })

        yield { type: 'choices', choices }

        const selectedIndex = await promise
        this.choiceResolver = null
        this.story.ChooseChoiceIndex(selectedIndex)
      } else {
        yield { type: 'end' }
        return
      }
    }
  }

  selectChoice(index: number): void {
    if (this.choiceResolver) {
      this.choiceResolver(index)
    }
  }

  trackVariables(names: string[]): void {
    this.trackedVariables = names
  }

  getVariables(): Record<string, unknown> {
    if (!this.story) return {}
    const vars: Record<string, unknown> = {}
    for (const name of this.trackedVariables) {
      try {
        vars[name] = this.story.variablesState[name]
      } catch {
        // Variable doesn't exist
      }
    }
    return vars
  }

  setVariable(name: string, value: unknown): void {
    if (this.story) {
      this.story.variablesState[name] = value
    }
  }

  getVariable(name: string): unknown {
    return this.story?.variablesState[name]
  }

  observeVariable(name: string, callback: (name: string, value: unknown) => void): void {
    this.story?.ObserveVariable(name, callback)
  }


  private evalCard(story: Story) {
    const tags = this.story?.currentTags;
    // do your thing
  }
}
