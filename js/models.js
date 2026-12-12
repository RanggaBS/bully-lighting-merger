/**
 * Represents a single LIGHT XML element inside a SCENE.
 */
export class LightObject {
  /**
   * @param {Element} element - Raw LIGHT XML element.
   */
  constructor(element) {
    this.element = element
    this.name = element.getAttribute('Name')
    this.type = element.getAttribute('Type')
  }
}

/**
 * Represents a SCENE XML element containing multiple LIGHT elements.
 */
export class SceneObject {
  /**
   * @param {Element} element - Raw SCENE XML element.
   */
  constructor(element) {
    this.element = element
    this.id = element.getAttribute('ID')
    this.lightsMap = new Map()
    this._initializeLights()
  }

  /**
   * Indexes all child LIGHT elements into the internal map.
   * @private
   */
  _initializeLights() {
    this.lightsMap.clear()
    const children = Array.from(this.element.children)

    for (const childElement of children) {
      if (childElement.tagName === 'LIGHT') {
        const lightObj = new LightObject(childElement)
        if (lightObj.name !== null) {
          this.lightsMap.set(lightObj.name, lightObj)
        }
      }
    }
  }

  /**
   * Overrides an existing LIGHT by Name or appends a new one into this SCENE.
   * @param {Element} modLightElement - Incoming LIGHT element from a mod XML document.
   * @param {XMLDocument} ownerDocument - Target base XML document used to import the node.
   * @returns {'skipped' | 'override' | 'append'} Action result status.
   */
  addOrOverrideLight(modLightElement, ownerDocument) {
    const tempLight = new LightObject(modLightElement)
    if (tempLight.name === null) {
      return 'skipped'
    }

    const importedElement = ownerDocument.importNode(modLightElement, true)
    const importedLight = new LightObject(importedElement)

    if (this.lightsMap.has(importedLight.name)) {
      const oldLight = this.lightsMap.get(importedLight.name)
      this.element.removeChild(oldLight.element)
      this.element.appendChild(importedElement)
      this.lightsMap.set(importedLight.name, importedLight)
      return 'override'
    }

    this.element.appendChild(importedElement)
    this.lightsMap.set(importedLight.name, importedLight)
    return 'append'
  }
}
