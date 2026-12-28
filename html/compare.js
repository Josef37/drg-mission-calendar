export const compareArrays = (a, b) => {
    // Longer arrays first.
    const result = compareItems(a.length, b.length)
    if (result !== 0) return -result

    for (let i = 0; i < Math.min(a.length, b.length); i++) {
        const result = compareItems(a[i], b[i])
        if (result !== 0) return result
    }
    return 0
}

export const compareItems = (a, b) => {
    if (a > b) return 1
    if (a < b) return -1
    return 0
}
