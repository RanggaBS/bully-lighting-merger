import { XmlLightMerger } from './merger.js'
import { ThemeManager } from './theme.js'
import { MergerUiController } from './ui.js'

const VANILLA_BASE_XML_PATH = './assets/vanilla_lights.xml'

/**
 * Coordinates UI state, theme persistence, and XML merging workflow.
 */
class MergerApplication {
  constructor() {
    this.ui = new MergerUiController(() => this.executeMerge())
    this.themeManager = new ThemeManager(this.ui.log)
    this.setTheme = this.setTheme.bind(this)
    this.executeMerge = this.executeMerge.bind(this)
  }

  /**
   * Boots the application, applies saved/system theme, and exposes DOM handlers.
   * @returns {void}
   */
  init() {
    this.themeManager.init()
    this.ui.bindGlobalEvents()
    this._exposeWindowHandlers()
    this.ui.log('INFO', 'Ready. Add a mod XML to start stacking layers.')
  }

  /**
   * Exposes required event handlers to window for inline HTML attributes.
   * @private
   * @returns {void}
   */
  _exposeWindowHandlers() {
    window.toggleMenu = this.ui.toggleMenu
    window.closeAllMenus = this.ui.closeAllMenus
    window.setTheme = this.setTheme
    window.clearLog = this.ui.clearLog
    window.triggerAddMod = this.ui.triggerAddMod
    window.handleFilesSelected = this.ui.handleFilesSelected
    window.loadDemoLayers = this.ui.loadDemoLayers
    window.deleteModItem = this.ui.deleteModItem
    window.moveModItem = this.ui.moveModItem
    window.clearAllMods = this.ui.clearAllMods
    window.handleOutputChange = this.ui.handleOutputChange
    window.focusOutputInput = this.ui.focusOutputInput
    window.simulateBrowseOutput = this.ui.simulateBrowseOutput
    window.executeMerge = this.executeMerge
  }

  /**
   * Updates active appearance theme mode.
   * @param {'system' | 'dark' | 'light'} themeMode - Selected theme mode.
   * @returns {void}
   */
  setTheme(themeMode) {
    this.themeManager.setTheme(themeMode)
  }

  /**
   * Fetches vanilla base XML, merges stacked mod layers in order, and exports XML.
   * @returns {Promise<void>}
   */
  async executeMerge() {
    if (this.ui.isMerging) {
      return
    }

    const outputFilename = this.ui.getOutputFilename()
    this.ui.setMergingState(true)
    this.ui.setStatus('busy', 'Merging…')

    try {
      this.ui.log('COMPILER', 'Starting core structural indexing sequence…')

      const baseResponse = await fetch(VANILLA_BASE_XML_PATH)
      if (!baseResponse.ok) {
        throw new Error(`Failed to load base file (${baseResponse.status})`)
      }

      const baseXmlText = await baseResponse.text()
      const merger = new XmlLightMerger(baseXmlText, this.ui.log)

      for (const layer of this.ui.modLayers) {
        if (!layer.fileObj) {
          this.ui.log(
            'INFO',
            `Skipped sample layer '${layer.name}' (no physical XML file attached).`
          )
          continue
        }

        const modXmlText = await layer.fileObj.text()
        merger.mergeMod(layer.name, modXmlText)
      }

      const mergedXmlContent = merger.serializeOutput()
      this.ui.downloadXmlFile(outputFilename, mergedXmlContent)

      this.ui.log('SUCCESS', `Merged file exported as: '${outputFilename}'`)
      this.ui.setStatus('success', 'Merged')
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error)
      this.ui.log('CRITICAL', `Merge failed: ${errorMessage}`)
      this.ui.setStatus('error', 'Failed')
    } finally {
      this.ui.setMergingState(false)
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const application = new MergerApplication()
  application.init()
})
