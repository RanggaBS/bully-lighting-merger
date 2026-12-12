/**
 * @typedef {Object} ModLayerItem
 * @property {string} id - Unique identifier for the layer entry.
 * @property {string} name - File name of the lighting mod XML.
 * @property {?File} fileObj - Browser File handle or null for sample layers.
 */

const LOG_LEVEL_COLORS = {
  INFO: '#8A8F9A',
  CONFIG: '#4C6FFF',
  LOAD: '#4C6FFF',
  ORDER: '#4C6FFF',
  REMOVE: '#D6493D',
  COMPILER: '#8A8F9A',
  SUCCESS: '#2E9E6E',
  ERROR: '#D6493D',
  CRITICAL: '#D6493D',
}

/**
 * Handles DOM state, mod layer list rendering, logs, menus, and file downloads.
 */
export class MergerUiController {
  /**
   * @param {function(): Promise<void>} onMergeRequest - Handler triggered when user starts merge.
   */
  constructor(onMergeRequest) {
    this.onMergeRequest = onMergeRequest
    /** @type {ModLayerItem[]} */
    this.modLayers = []
    this.isMerging = false

    this.log = this.log.bind(this)
    this.clearLog = this.clearLog.bind(this)
    this.triggerAddMod = this.triggerAddMod.bind(this)
    this.handleFilesSelected = this.handleFilesSelected.bind(this)
    this.loadDemoLayers = this.loadDemoLayers.bind(this)
    this.deleteModItem = this.deleteModItem.bind(this)
    this.moveModItem = this.moveModItem.bind(this)
    this.clearAllMods = this.clearAllMods.bind(this)
    this.handleOutputChange = this.handleOutputChange.bind(this)
    this.focusOutputInput = this.focusOutputInput.bind(this)
    this.simulateBrowseOutput = this.simulateBrowseOutput.bind(this)
    this.toggleMenu = this.toggleMenu.bind(this)
    this.closeAllMenus = this.closeAllMenus.bind(this)
  }

  /**
   * Binds global document listeners for menus, drag-and-drop, and keyboard shortcuts.
   * @returns {void}
   */
  bindGlobalEvents() {
    document.addEventListener('click', (clickEvent) => {
      const targetElement = clickEvent.target
      if (
        !(targetElement instanceof Element) ||
        !targetElement.closest('.dropdown-container')
      ) {
        this.closeAllMenus()
      }
    })

    this._setupDragAndDrop()
    this._setupShortcuts()
    this.renderModList()
  }

  /**
   * Configures drag-and-drop behavior on the mod layers container.
   * @private
   * @returns {void}
   */
  _setupDragAndDrop() {
    const dropzone = document.getElementById('dropzone')
    if (!dropzone) {
      return
    }

    const dragOverEvents = ['dragenter', 'dragover']
    for (const eventName of dragOverEvents) {
      dropzone.addEventListener(eventName, (dragEvent) => {
        dragEvent.preventDefault()
        dropzone.classList.add(
          'ring-2',
          'ring-light-accent',
          'dark:ring-dark-accent'
        )
      })
    }

    const dragLeaveEvents = ['dragleave', 'drop']
    for (const eventName of dragLeaveEvents) {
      dropzone.addEventListener(eventName, (dragEvent) => {
        dragEvent.preventDefault()
        dropzone.classList.remove(
          'ring-2',
          'ring-light-accent',
          'dark:ring-dark-accent'
        )
      })
    }

    dropzone.addEventListener('drop', (dragEvent) => {
      const droppedFiles = Array.from(dragEvent.dataTransfer?.files || [])
      this.addModFiles(droppedFiles)
    })
  }

  /**
   * Configures Ctrl/Cmd+O and F5 keyboard shortcuts.
   * @private
   * @returns {void}
   */
  _setupShortcuts() {
    document.addEventListener('keydown', (keyEvent) => {
      if (
        (keyEvent.ctrlKey || keyEvent.metaKey) &&
        keyEvent.key.toLowerCase() === 'o'
      ) {
        keyEvent.preventDefault()
        this.triggerAddMod()
      } else if (keyEvent.key === 'F5') {
        keyEvent.preventDefault()
        this.onMergeRequest()
      }
    })
  }

  /**
   * Appends a formatted timestamped entry to the Activity Log panel.
   * @param {string} level - Log level tag.
   * @param {string} message - Log message text.
   * @returns {void}
   */
  log(level, message) {
    const container = document.getElementById('log-container')
    if (!container) {
      return
    }

    const currentTime = new Date()
    const timestamp = currentTime.toTimeString().split(' ')[0]
    const paddedLevel = level.padEnd(9, ' ')
    const textColor = LOG_LEVEL_COLORS[level] || '#8A8F9A'

    const logLine = document.createElement('div')
    logLine.className = 'whitespace-pre'
    logLine.style.color = textColor
    logLine.textContent = `[${timestamp}] ${paddedLevel}${message}`

    container.appendChild(logLine)
    container.scrollTop = container.scrollHeight
  }

  /**
   * Clears all lines in the Activity Log panel.
   * @returns {void}
   */
  clearLog() {
    const container = document.getElementById('log-container')
    if (container) {
      container.innerHTML = ''
    }
    this.log('INFO', 'Activity log cleared.')
  }

  /**
   * Updates status indicator dot color and label in the footer bar.
   * @param {'ready' | 'busy' | 'success' | 'error'} kind - Status category.
   * @param {string} statusText - Displayed status label.
   * @returns {void}
   */
  setStatus(kind, statusText) {
    const statusDot = document.getElementById('status-dot')
    const statusLabel = document.getElementById('status-text')
    if (!statusDot || !statusLabel) {
      return
    }

    statusDot.className = 'text-sm'
    if (kind === 'ready' || kind === 'success') {
      statusDot.classList.add('text-light-success', 'dark:text-dark-success')
    } else if (kind === 'busy') {
      statusDot.classList.add(
        'text-light-accent',
        'dark:text-dark-accent',
        'animate-pulse'
      )
    } else if (kind === 'error') {
      statusDot.classList.add('text-light-danger', 'dark:text-dark-danger')
    }

    statusLabel.textContent = statusText
  }

  /**
   * Toggles merge button lock state during compilation.
   * @param {boolean} busy - True while merge is running.
   * @returns {void}
   */
  setMergingState(busy) {
    this.isMerging = busy
    const mergeButton = document.getElementById('btn-merge')
    if (mergeButton) {
      mergeButton.disabled = busy
    }
  }

  /**
   * Opens the hidden XML file picker dialog.
   * @returns {void}
   */
  triggerAddMod() {
    const fileInput = document.getElementById('mod-file-input')
    if (fileInput instanceof HTMLInputElement) {
      fileInput.click()
    }
  }

  /**
   * Handles files selected from the file input element.
   * @param {Event} changeEvent - File input change event.
   * @returns {void}
   */
  handleFilesSelected(changeEvent) {
    const fileInput = changeEvent.target
    if (!(fileInput instanceof HTMLInputElement)) {
      return
    }

    const selectedFiles = Array.from(fileInput.files || [])
    this.addModFiles(selectedFiles)
    fileInput.value = ''
  }

  /**
   * Validates and appends XML files to the layer stack.
   * @param {File[]} files - Array of File objects to add.
   * @returns {void}
   */
  addModFiles(files) {
    let addedCount = 0

    for (const file of files) {
      if (!file.name.toLowerCase().endsWith('.xml')) {
        this.log('ERROR', `Skipped invalid file: '${file.name}' (XML required)`)
        continue
      }

      const alreadyExists = this.modLayers.some(
        (layer) => layer.name === file.name
      )
      if (!alreadyExists) {
        this.modLayers.push({
          id: crypto.randomUUID(),
          name: file.name,
          fileObj: file,
        })
        this.log('LOAD', `Added layer: '${file.name}'`)
        addedCount += 1
      } else {
        this.log('INFO', `Layer '${file.name}' is already in the stack.`)
      }
    }

    if (addedCount > 0) {
      this.renderModList()
    }
  }

  /**
   * Populates placeholder sample layers for UI testing.
   * @returns {void}
   */
  loadDemoLayers() {
    const sampleNames = [
      'insanity_edition_lighting.xml',
      'enhanced_campus_nights_v2.xml',
      'warm_streetlamps_fix.xml',
    ]

    for (const sampleName of sampleNames) {
      const exists = this.modLayers.some((layer) => layer.name === sampleName)
      if (!exists) {
        this.modLayers.push({
          id: crypto.randomUUID(),
          name: sampleName,
          fileObj: null,
        })
        this.log('LOAD', `Added sample layer: '${sampleName}'`)
      }
    }

    this.renderModList()
  }

  /**
   * Removes a mod layer at the given index.
   * @param {number} layerIndex - Index of layer to delete.
   * @returns {void}
   */
  deleteModItem(layerIndex) {
    const targetLayer = this.modLayers[layerIndex]
    if (!targetLayer) {
      return
    }
    this.modLayers.splice(layerIndex, 1)
    this.log('REMOVE', `Removed layer: '${targetLayer.name}'`)
    this.renderModList()
  }

  /**
   * Moves a mod layer up or down in the override stack.
   * @param {number} layerIndex - Current index of the layer.
   * @param {number} direction - Offset (-1 for up, +1 for down).
   * @returns {void}
   */
  moveModItem(layerIndex, direction) {
    const targetIndex = layerIndex + direction
    if (targetIndex < 0 || targetIndex >= this.modLayers.length) {
      return
    }

    const currentItem = this.modLayers[layerIndex]
    this.modLayers[layerIndex] = this.modLayers[targetIndex]
    this.modLayers[targetIndex] = currentItem

    this.log(
      'ORDER',
      `Moved '${currentItem.name}' to position #${targetIndex + 1}`
    )
    this.renderModList()
  }

  /**
   * Clears all mod layers from the stack.
   * @returns {void}
   */
  clearAllMods() {
    if (this.modLayers.length === 0) {
      return
    }
    this.modLayers = []
    this.log('REMOVE', 'Cleared all mod layers.')
    this.renderModList()
  }

  /**
   * Re-renders the mod layers list and footer counter.
   * @returns {void}
   */
  renderModList() {
    const container = document.getElementById('mod-list-container')
    const emptyState = document.getElementById('empty-state')
    const layerCountLabel = document.getElementById('layer-count')
    if (!container || !emptyState || !layerCountLabel) {
      return
    }

    container.innerHTML = ''
    const totalLayers = this.modLayers.length

    if (totalLayers === 0) {
      emptyState.classList.remove('hidden')
    } else {
      emptyState.classList.add('hidden')
    }

    this.modLayers.forEach((modItem, rowIndex) => {
      const isFirst = rowIndex === 0
      const isLast = rowIndex === totalLayers - 1

      const rowElement = document.createElement('div')
      rowElement.className =
        'h-12 bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-xl px-3 flex items-center gap-3 transition hover:border-light-accent/50 dark:hover:border-dark-accent/50'

      rowElement.innerHTML = `
                <span class="w-6 h-6 rounded-full bg-light-accent dark:bg-dark-accent text-white text-xs font-bold flex items-center justify-center shrink-0">
                    ${rowIndex + 1}
                </span>
                <span class="font-mono text-xs flex-1 truncate text-light-text dark:text-dark-text" title="${
                  modItem.name
                }">
                    ${modItem.name}
                </span>
                <div class="flex flex-col gap-0.5">
                    <button
                        onclick="moveModItem(${rowIndex}, -1)"
                        ${isFirst ? 'disabled' : ''}
                        class="w-6 h-4 rounded text-[10px] leading-none flex items-center justify-center text-light-textMuted dark:text-dark-textMuted hover:bg-light-ghostHover dark:hover:bg-dark-ghostHover disabled:opacity-25 disabled:pointer-events-none"
                        title="Move Up"
                    >▲</button>
                    <button
                        onclick="moveModItem(${rowIndex}, 1)"
                        ${isLast ? 'disabled' : ''}
                        class="w-6 h-4 rounded text-[10px] leading-none flex items-center justify-center text-light-textMuted dark:text-dark-textMuted hover:bg-light-ghostHover dark:hover:bg-dark-ghostHover disabled:opacity-25 disabled:pointer-events-none"
                        title="Move Down"
                    >▼</button>
                </div>
                <button
                    onclick="deleteModItem(${rowIndex})"
                    class="w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center text-light-textMuted dark:text-dark-textMuted hover:bg-light-danger hover:text-white dark:hover:bg-dark-danger transition"
                    title="Remove Layer"
                >✕</button>
            `
      container.appendChild(rowElement)
    })

    layerCountLabel.textContent = `${totalLayers} layer${
      totalLayers !== 1 ? 's' : ''
    }`
  }

  /**
   * Returns the sanitized output filename from the output input field.
   * @returns {string} Output XML file name.
   */
  getOutputFilename() {
    const outputInput = document.getElementById('input-output-path')
    if (!(outputInput instanceof HTMLInputElement)) {
      return 'gsa_info.xml'
    }
    return outputInput.value.trim() || 'gsa_info.xml'
  }

  /**
   * Normalizes and logs output filename updates.
   * @param {string} rawValue - Input field value.
   * @returns {void}
   */
  handleOutputChange(rawValue) {
    const cleanName = rawValue.trim() || 'gsa_info.xml'
    const outputInput = document.getElementById('input-output-path')
    if (outputInput instanceof HTMLInputElement) {
      outputInput.value = cleanName
    }
    this.log('CONFIG', `Output filename set to: '${cleanName}'`)
  }

  /**
   * Focuses and selects text inside the output filename input.
   * @returns {void}
   */
  focusOutputInput() {
    const outputInput = document.getElementById('input-output-path')
    if (outputInput instanceof HTMLInputElement) {
      outputInput.focus()
      outputInput.select()
    }
  }

  /**
   * Prompts for a custom output filename for browser download.
   * @returns {void}
   */
  simulateBrowseOutput() {
    const currentName = this.getOutputFilename()
    const enteredName = prompt(
      'Enter output XML filename for browser download:',
      currentName
    )
    if (enteredName && enteredName.trim() !== '') {
      const trimmedName = enteredName.trim()
      const finalName = trimmedName.toLowerCase().endsWith('.xml')
        ? trimmedName
        : `${trimmedName}.xml`
      this.handleOutputChange(finalName)
    }
  }

  /**
   * Triggers a browser download for the generated XML content.
   * @param {string} filename - Target file name.
   * @param {string} xmlContent - Serialized XML text.
   * @returns {void}
   */
  downloadXmlFile(filename, xmlContent) {
    const xmlBlob = new Blob([xmlContent], {
      type: 'application/xml;charset=utf-8',
    })
    const downloadUrl = URL.createObjectURL(xmlBlob)
    const linkElement = document.createElement('a')
    linkElement.href = downloadUrl
    linkElement.download = filename
    document.body.appendChild(linkElement)
    linkElement.click()
    document.body.removeChild(linkElement)
    URL.revokeObjectURL(downloadUrl)
  }

  /**
   * Toggles a top menu dropdown by element ID.
   * @param {string} menuId - Dropdown menu element ID.
   * @returns {void}
   */
  toggleMenu(menuId) {
    const targetMenu = document.getElementById(menuId)
    if (!targetMenu) {
      return
    }
    const shouldOpen = targetMenu.classList.contains('hidden')
    this.closeAllMenus()
    if (shouldOpen) {
      targetMenu.classList.remove('hidden')
    }
  }

  /**
   * Closes all open dropdown menus.
   * @returns {void}
   */
  closeAllMenus() {
    const dropdownMenus = document.querySelectorAll('.dropdown-menu')
    for (const menuElement of dropdownMenus) {
      menuElement.classList.add('hidden')
    }
  }
}
