// A fixed chart gives every visitor the same 60 timing windows.
const duration = 30000, flight = 1500, windowMs = 160

function round() {
    const notes = []
    const phrases = ['01210120', '21020210', '10212012', '02102101', '21012021', '12010212', '01202120', '2101']
    let time = flight
    for (const phrase of phrases) {
        for (const lane of phrase) {
            notes.push({lane: Number(lane), time})
            time += notes.length <= 16 ? 550 : notes.length <= 40 ? 475 : 375
        }
    }
    const stats = {points: 0, perfect: 0, good: 0, misses: 0, streak: 0}

    function miss() {
        stats.misses++;
        stats.streak = 0;
        return 'Miss'
    }

    function advance(now) {
        let result = ''
        for (const note of notes) {
            if (note.time + windowMs >= now) break
            if (!note.done) {
                note.done = true;
                result = miss()
            }
        }
        return result
    }

    function play(lane, now) {
        advance(now)
        if (now >= duration || now < 0) return ''
        const note = notes.find(n => !n.done && n.lane === lane && Math.abs(now - n.time) <= windowMs)
        if (!note) {
            stats.streak = 0;
            stats.points = Math.max(0, stats.points - 50);
            return 'Off beat · −50'
        }
        note.done = true
        const delta = now - note.time
        const perfect = Math.abs(delta) <= 65
        stats[perfect ? 'perfect' : 'good']++
        const bonus = (perfect ? 150 : 75) + Math.min(10, stats.streak) * 5
        stats.streak++
        stats.points += bonus
        return (perfect ? 'Perfect' : delta < 0 ? 'Early' : 'Late') + ' +' + bonus
    }

    return {stats, notes, play, advance}
}

if (typeof module !== 'undefined') module.exports = round
else setup()

function setup() {
    const el = id => document.getElementById(id)
    const pads = Array.from(el('pads').children)
    let game, startTime, best = 0
    try {
        best = Number(localStorage.getItem('pulsequay.best')) || 0
    } catch {
    }
    el('best').textContent = best
    const dots = []

    function render(now) {
        let count = 0
        for (const note of game.notes) {
            if (note.done || note.time - now > flight) continue
            if (!dots[count]) dots.push(el('harbor').appendChild(document.createElement('div')))
            const dot = dots[count++]
            dot.className = 'note port' + note.lane
            dot.style.left = (note.lane * 100 / 3 + 3.66) + '%'
            dot.style.top = (78 * (1 + (now - note.time) / flight)) + '%'
            dot.style.transform = 'translateY(-50%)'
            dot.hidden = false
        }
        for (let i = count; i < dots.length; i++) dots[i].hidden = true
    }

    function update(message) {
        if (message) el('feedback').textContent = message
        el('score').textContent = game.stats.points
        el('chain').textContent = game.stats.streak
    }

    function tick() {
        const now = Math.min(duration, performance.now() - startTime)
        update(game.advance(now))
        render(now)
        el('time').textContent = (Math.ceil((duration - now) / 100) / 10).toFixed(1)
        el('bar').style.transform = 'scaleX(' + (1 - now / duration) + ')'
        if (now < duration) return requestAnimationFrame(tick)
        const {points, perfect, good, misses} = game.stats
        el('feedback').textContent = perfect + ' perfect · ' + good + ' good · ' + misses + ' missed'
        el('start').textContent = (points > best ? 'NEW BEST! · ' : '') + 'PLAY AGAIN ↵'
        best = Math.max(best, points)
        el('best').textContent = best
        try {
            localStorage.setItem('pulsequay.best', String(best))
        } catch {
        }
        game = null
        pads.forEach(b => b.disabled = true)
        el('start').disabled = false
        el('start').focus({preventScroll: true})
    }

    function play(i) {
        if (!game) return
        update(game.play(i, performance.now() - startTime))
        pads[i].classList.add('active')
        setTimeout(() => pads[i].classList.remove('active'), 100)
    }

    function start() {
        if (game) return
        game = round()
        startTime = performance.now()
        el('start').disabled = true
        el('start').textContent = 'ROUND LIVE'
        pads.forEach(b => b.disabled = false)
        update('Catch the first pulse!')
        tick()
    }

    pads.forEach((b, i) => {
        b.onpointerdown = e => {
            if (e.button === 0) play(i)
        }
        b.onclick = e => {
            if (e.detail === 0) play(i)
        }
    })
    el('start').onclick = start
    document.addEventListener('keydown', e => {
        if (e.altKey || e.ctrlKey || e.metaKey) return
        if (e.repeat) {
            if (['Enter', ' '].includes(e.key)) e.preventDefault();
            return
        }
        if (!game && e.key === 'Enter') {
            e.preventDefault();
            start()
        }
        const i = 'asd'.indexOf(e.key.toLowerCase())
        if (i >= 0) play(i)
    })
    game = round()
    render(1200)
    game = null
}
