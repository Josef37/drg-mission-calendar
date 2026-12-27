export const Order = {
    asc: "asc",
    desc: "desc",
    none: "none",
}

export class SortTable {
    constructor(container, columns) {
        this.container = container
        this.tableBody = null
        this.columns = columns
        this.data = []
        this.sortKeys = []

        this.#buildHeader()
    }

    #buildHeader() {
        const headerHtml = `<tr>
            ${this.columns.map(({ key, title }) =>
            `<th data-sort-key=${key} data-sort-order="${Order.none}">${title}</th>`)
                .join(`\n`)}
        </tr>`

        const tableHtml = `<table>
            <thead>${headerHtml}</thead>
            <tbody></tbody>
        </table>`

        this.container.innerHTML = tableHtml
        this.tableBody = this.container.querySelector('tbody')
        this.#addEventListeners()
    }

    #addEventListeners() {
        this.container.querySelectorAll('[data-sort-key]').forEach(element => {
            const key = element.getAttribute('data-sort-key')
            element.addEventListener('click', () => this.toggleSortKey(key))
        })
    }

    setData(data) {
        this.data = data
        this.#sortData()
    }

    toggleSortKey(key) {
        const currentIndex = this.sortKeys.findIndex(_ => _.key === key)

        const element = this.container.querySelector(`[data-sort-key="${key}"]`)

        if (currentIndex === -1) {
            this.sortKeys.push({ key, order: Order.asc })
            element.setAttribute(`data-sort-order`, Order.asc)
        }
        else if (this.sortKeys[currentIndex].order == Order.asc) {
            this.sortKeys[currentIndex].order = Order.desc
            element.setAttribute(`data-sort-order`, Order.desc)
        }
        else {
            this.sortKeys.splice(currentIndex, 1)
            element.setAttribute(`data-sort-order`, Order.none)
        }

        this.#sortData()
    }

    #sortData() {
        const compareEntries = (a, b) => {
            for (const { key, order } of this.sortKeys) {
                const result = compare(order, a[key], b[key])
                if (result !== 0) return result
            }
            return 0
        }
        const compare = (order, a, b) => {
            const factor = order === Order.asc ? 1 : -1
            return Array.isArray(a)
                ? factor * compareArrays(a, b)
                : factor * compareItems(a, b)
        }

        this.#updateTableBody(this.data.toSorted(compareEntries))
    }

    #updateTableBody(data) {
        const formatCell = (value) => {
            if (Array.isArray(value)) return value.join(', ')
            return value.toString()
        }

        const bodyHtml = data.map(entry =>
            `<tr>${this.columns.map(({ key }) =>
                `<td>${formatCell(entry[key])}</td>`
            ).join(`\n`)}</tr>`
        ).join('\n')

        this.tableBody.innerHTML = bodyHtml
    }
}

const compareArrays = (a, b) => {
    // Longer arrays first.
    const result = compareItems(a.length, b.length)
    if (result !== 0) return -result

    for (let i = 0; i < Math.min(a.length, b.length); i++) {
        const result = compareItems(a[i], b[i])
        if (result !== 0) return result
    }
    return 0
}

const compareItems = (a, b) => {
    if (a > b) return 1
    if (a < b) return -1
    return 0
}
