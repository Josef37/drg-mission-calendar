import { compareItems } from "./compare.js";
import { dicts } from "./dicts.js";
import { Filter } from "./filter.js";
import { requestMissionsForTime } from "./request.js";
import { SortTable } from "./sort-table.js";

const updateMissions = async () => {
    const time = getTimeFromInput()

    const missions = await requestMissionsForTime(time)
    if (!missions) {
        console.log("Failed to get mission data for given time.")
        return
    }
    const filteredMissions = missions.filter(
        mission => filters.every(filter => filter.filterMission(mission))
    )
    table.setData(filteredMissions)
}

const MINUTES = 60 * 1000
const roundTimeToCycle = (time) => {
    return time - (time % (30 * MINUTES))
}
const addCycles = (amount) => {
    const time = getTimeFromInput()
    const newTime = roundTimeToCycle(time) + amount * (30 * MINUTES)
    timeInput.value = getLocalDatetime(new Date(newTime))
    updateMissions()
}
const setToCurrent = () => {
    const newTime = roundTimeToCycle(new Date())
    timeInput.value = getLocalDatetime(new Date(newTime))
    updateMissions()
}

const getLocalDatetime = (date = new Date()) => {
    const offsetMs = date.getTimezoneOffset() * 60 * 1000
    return new Date(date.getTime() - offsetMs).toISOString().slice(0, -8)
}

const timeInput = document.querySelector('#time')
timeInput.step = 30 * 60
const getTimeFromInput = () => new Date(timeInput.value).getTime()
timeInput.addEventListener('change', updateMissions)

document.querySelector('#previous')
    .addEventListener('click', () => addCycles(-1))
document.querySelector('#current')
    .addEventListener('click', () => setToCurrent())
document.querySelector('#next')
    .addEventListener('click', () => addCycles(1))

const filters = []
const capitalize = (string) => `${string?.[0]?.toUpperCase() ?? ''}${string.slice(1)}`
const createFilter = (key, values, transform) => {
    const filter = new Filter(key, updateMissions, transform)
    const legend = capitalize(key)
    const options = values
        .map(value => Array.isArray(value) ? { value: value[0], label: value[1] } : { value, label: value || `(none)` })
        .map(({ value, label }) => ({ id: `${key}.${value}`, value, label }))
        .toSorted(compareItems)
    const element = filter.createElement(legend, options)

    filters.push(filter)
    document.querySelector('#filters').append(element)
}
createFilter('biome', dicts.biome.toSorted())
createFilter('primary', dicts.primary.toSorted())
createFilter('secondary', dicts.secondary.toSorted())
createFilter('duration', ["1", "2", "3"], _ => _.toString())
createFilter('complexity', ["1", "2", "3"], _ => _.toString())
createFilter('mutator', dicts.mutator.toSorted())
createFilter('warnings', dicts.warning.toSorted())
createFilter('seasons', [["0", "Unseasoned"], ["1", "Season 1+2"], ["3", "Season 3+4"], ["4", "Season 4"], ["5", "Season 5"], ["6", "Season 6"], ["7", "Season 7"]], _ => _.toString())

document.querySelector('#toggle-filters')
    .addEventListener('click', () => document.querySelector('#filters').classList.toggle('hidden'))

const output = document.querySelector('#output')
const table = new SortTable(output, [
    { key: `name`, title: `Name` },
    { key: `biome`, title: `Biome` },
    { key: `primary`, title: `Primary` },
    { key: `secondary`, title: `Secondary` },
    { key: `duration`, title: `Duration` },
    { key: `complexity`, title: `Complexity` },
    { key: `mutator`, title: `Mutator` },
    { key: `warnings`, title: `Warnings` },
    { key: `seasons`, title: `Seasons` },
])

// align to 30 minute cycles and fetch once at the start
setToCurrent()
