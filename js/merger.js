import { SceneObject } from './models.js'

/**
 * @callback LogCallback
 * @param {string} level - Log severity or category level.
 * @param {string} message - Log message content.
 * @returns {void}
 */

/**
 * Handles sequential merging of lighting mod XML documents onto a base XML document.
 */
export class XmlLightMerger {
  /**
   * @param {string} baseXmlText - Raw XML string of the base file.
   * @param {?LogCallback} [logCallback=null] - Optional callback function for summary logs.
   */
  constructor(baseXmlText, logCallback = null) {
    this.baseXmlText = baseXmlText
    this.baseDoc = this._parseXml(baseXmlText)
    this.baseRoot = this.baseDoc.documentElement
    this.sceneMap = new Map()
    this.logCallback = logCallback

    this._buildSceneMap()
  }

  /**
   * Parses raw XML text into an XMLDocument and throws on invalid XML.
   * @private
   * @param {string} xmlText - Raw XML string to parse.
   * @returns {XMLDocument} Parsed XML document.
   */
  _parseXml(xmlText) {
    const parser = new DOMParser()
    const xmlDoc = parser.parseFromString(xmlText, 'application/xml')
    const parseError = xmlDoc.querySelector('parsererror')
    if (parseError) {
      throw new Error('Failed to parse XML content.')
    }
    return xmlDoc
  }

  /**
   * Sends a log entry to the configured callback if available.
   * @private
   * @param {string} level - Log level tag.
   * @param {string} message - Log text.
   * @returns {void}
   */
  _internalLog(level, message) {
    if (typeof this.logCallback === 'function') {
      this.logCallback(level, message)
    }
  }

  /**
   * Indexes all SCENE elements from the base XML root into sceneMap.
   * @private
   * @returns {void}
   */
  _buildSceneMap() {
    this.sceneMap.clear()
    const children = Array.from(this.baseRoot.children)

    for (const sceneElement of children) {
      if (sceneElement.tagName === 'SCENE') {
        const sceneObj = new SceneObject(sceneElement)
        if (sceneObj.id !== null) {
          this.sceneMap.set(sceneObj.id, sceneObj)
        }
      }
    }
  }

  /**
   * Merges a single mod XML string into the current base XML state.
   * @param {string} modName - Display name or filename of the mod layer.
   * @param {string} modXmlText - Raw XML string of the mod layer.
   * @returns {void}
   */
  mergeMod(modName, modXmlText) {
    const modDoc = this._parseXml(modXmlText)
    const modRoot = modDoc.documentElement

    let overriddenLightsCount = 0
    let appendedLightsCount = 0
    let appendedScenesCount = 0

    const modChildren = Array.from(modRoot.children)

    for (const modSceneElement of modChildren) {
      if (modSceneElement.tagName !== 'SCENE') {
        continue
      }

      const sceneId = modSceneElement.getAttribute('ID') || ''

      if (this.sceneMap.has(sceneId)) {
        const targetScene = this.sceneMap.get(sceneId)
        const sceneChildren = Array.from(modSceneElement.children)

        for (const modLightElement of sceneChildren) {
          if (modLightElement.tagName !== 'LIGHT') {
            continue
          }

          const status = targetScene.addOrOverrideLight(
            modLightElement,
            this.baseDoc
          )
          if (status === 'override') {
            overriddenLightsCount += 1
          } else if (status === 'append') {
            appendedLightsCount += 1
          }
        }
      } else {
        const importedSceneElement = this.baseDoc.importNode(
          modSceneElement,
          true
        )
        this.baseRoot.appendChild(importedSceneElement)

        const newSceneObj = new SceneObject(importedSceneElement)
        if (newSceneObj.id !== null) {
          this.sceneMap.set(newSceneObj.id, newSceneObj)
        }

        appendedScenesCount += 1
      }
    }

    this._internalLog('COMPILER', `Layer injected: '${modName}'`)
    if (appendedScenesCount > 0) {
      this._internalLog(
        'COMPILER',
        `  -> Created ${appendedScenesCount} new SCENE(s)`
      )
    }
    this._internalLog(
      'COMPILER',
      `  -> Modified ${overriddenLightsCount} lights (overrode) & added ${appendedLightsCount} new lights.`
    )
  }

  /**
   * Serializes the merged base XML document into a UTF-8 XML string.
   * @returns {string} Serialized XML output.
   */
  serializeOutput() {
    const serializer = new XMLSerializer()
    let serialized = serializer.serializeToString(this.baseDoc)

    // Hapus deklarasi XML bawaan jika ada agar tidak dobel di baris ke-2
    serialized = serialized.replace(/^\s*<\?xml[\s\S]*?\?>\s*/i, '')
    // Rapikan baris kosong berlebih akibat text node indentasi
    serialized = serialized.replace(/(\r?\n[ \t]*){2,}/g, '\n')

    return `<?xml version="1.0" encoding="utf-8"?>\n${serialized}`
  }
}
