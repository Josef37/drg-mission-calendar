export class Filter {
    constructor(key, callback, transform = _ => _) {
        this.key = key
        this.checkboxes = []
        this.checked = []
        this.callback = callback
        this.transform = transform
    }

    createElement(legend, options) {
        const container = document.createElement('div')
        container.innerHTML = `<fieldset>
            <legend>${legend} <button id="${this.key}-all">Toggle all</button></legend>
            ${options.map(({ id, value, label }) => `<div>
                <input type="checkbox" id="${id}" name="${this.key}" value="${value}" />
                <label for="${id}">${label}</label>
            </div>`).join('\n')}
            </fieldset>`
        this.checkboxes = [...container.querySelectorAll(`input[type="checkbox"]`)]
        this.checkboxes.forEach(input => input.addEventListener('change', () => this.onChange()))
        container.querySelector(`#${this.key}-all`).addEventListener('click', () => {
            const current = this.checkboxes.every(_ => _.checked)
            this.checkboxes.forEach(_ => _.checked = !current)
            this.onChange()
        })
        return container
    }

    onChange() {
        this.checked = this.checkboxes.filter(_ => _.checked).map(_ => _.value)
        this.callback()
    }

    filterMission(mission) {
        if (this.checked.length === 0) return true

        return makeArray(mission[this.key])
            .map(value => this.transform(value))
            .some(value => this.checked.includes(value))
    }
}

const makeArray = (value) => Array.isArray(value) ? value : [value]
