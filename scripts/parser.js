const states = [
    /\[/,
    /[=[\]]/,
    /\]/
]
const tagList = ['*', 'img', 'url', 'color', 'size', 'font', 'align', 'quote', 'spoiler', 'roll', 'dohtml', 'list', 'hr', 'b', 'i', 'u', 's', 'table', 'tr', 'td', 'code', 'center', 'right']
const whitelist = {
    'img': /^https?:\/\//,
    'url': /^(https?|ftps?|ircs?):\/\//,
    'color': /[A-Za-z]+|#(?:[0-9a-f]{3}){1,2}/,
    'font': '[1-14]'
}
const tagInfo = [
    ['li'],
    ['img', 'src', {
        alt: '',
        border: 0
    }],
    ['a', 'href'],
    ['font', 'color'],
    ['font', 'size'],
    ['font', 'face'],
    // align
    function (arg, content) {
        let el = document.createDocumentFragment()

        let tmp = document.createElement('div')
        tmp.style.textAlign = arg
        tmp.appendChild(parser.parse(content))

        el.appendChild(tmp)

        return el
    },
    //quote
    function (arg, content) {
        let el = document.createDocumentFragment()

        let tmp = document.createElement('blockquote')
        tmp.appendChild(parser.parse(content))

        el.appendChild(tmp)

        return el
    },

    // spoiler
    function (arg, content) {
        let el = document.createElement('div')
        let toggleImg = document.createElement('div')

        toggleImg.innerText = 'The following content will be shown as a spoiler:'
        toggleImg.classList.add('spoiler')
        el.appendChild(toggleImg)

        let spoilerDiv = document.createElement('div')
        spoilerDiv.classList.add('spoiler-content')
        spoilerDiv.appendChild(parser.parse(content))
        el.appendChild(spoilerDiv)

        return el
    },
    // dice roll
    function (arg, code) {

        let res = 0
        let message = 'dice roll error'
        const numbers = code.split('d')
        let rot = numbers[0]

        if (numbers.length === 2) {
            const plus = numbers[1].split('+')
            const minus = numbers[1].split('-')

            if (plus.length >= 2) {
                while (rot > 0) {
                    res += Math.floor(Math.random() * parseInt(plus[0])) + 1
                    rot--
                }
                res += parseInt(plus[1])
                message = `${code} = ${res}`
            } else if (minus.length >= 2) {
                while (rot > 0) {
                    res += Math.floor(Math.random() * parseInt(minus[0])) + 1
                    rot--
                }
                res -= parseInt(minus[1])
                message = `${code} = ${res}`
            } else {
                while (rot > 0) {
                    res += Math.floor(Math.random() * parseInt(numbers[1])) + 1
                    rot--
                }
                message = `${code} = ${res}`
            }
        }

        let el = document.createDocumentFragment()
        let tmp = document.createElement('b')
        tmp.appendChild(parser.parse(message))

        el.appendChild(tmp)

        return el
    },
    // html
    function (arg, code) {
        let el = document.createDocumentFragment()
        let tmp = document.createElement('div')
        tmp.innerHTML = code

        el.appendChild(tmp)

        return el
    },
    ['ul']
]

const parser = {
    input: document.getElementById('input'),
    output: document.getElementById('output'),
    words: document.getElementById('words'),
    characters: document.getElementById('characters'),
    flavor: ['mal', 'xenforo', 'phpbb', 'mybb'].includes(localStorage.bbcodeFlavor) ? localStorage.bbcodeFlavor : 'standard',
    parse: function (text) {
        if (parser.flavor !== 'standard') return parser.parseForum(text)
        let oldp = 0
        let newp = 0
        let state = 0
        let result = document.createDocumentFragment()
        let tagArr = []
        let attributeArr = []

        function addTextNode(text) {
            text.split('\n').forEach(function (content, n, arr) {
                result.appendChild(
                    document.createTextNode(content)
                )

                if (n !== arr.length - 1) {
                    result.appendChild(document.createElement('br'))
                }
            })
        }

        do {
            newp = text
                .substr(oldp)
                .search(states[state])

            let foundTag = newp !== -1
            if (foundTag) {
                newp += oldp
            } else {
                newp = text.length
            }

            let content
            let tag
            let closingTag
            let closingAttr
            let hasAttributes
            let tagIndex = -1
            let foundChar

            switch (state) {
                case 0:
                    content = text.substring(oldp, newp)

                    if (content) addTextNode(content)
                    if (foundTag) state = 1
                    break

                case 1:
                    tag = text.substring(oldp, newp)
                    tagArr.push(tag)

                    foundChar = text.charAt(newp)

                    if (foundChar === '[') {
                        addTextNode('[')
                        break
                    }

                    hasAttributes = foundChar === '='

                    if (!hasAttributes) {
                        attributeArr.push('')

                        if (tag === '*' || tag === 'hr') {
                            text = text.substr(0, newp + 1) + '[/' + tag + ']' +
                                text.substr(newp + 1)
                        }
                    }
                    state = 3 - hasAttributes
                    break

                case 2:
                    attributeArr.push(
                        text.substring(oldp, newp))

                    state = 3
                    break
            }

            oldp = newp + 1

            if (state === 3) {
                closingTag = tagArr.pop()
                closingAttr = attributeArr.pop()

                let endedStartTag = text.indexOf(']', newp)
                newp = closingTag === 'img' && closingAttr ? endedStartTag : text.indexOf('[/' + closingTag + ']', oldp)

                let openedTag
                if (newp === -1) {
                    newp = text.length
                    openedTag = true
                } else {
                    tagIndex = tagList.indexOf(closingTag)
                }

                content = text.substring(oldp, newp)

                if (tagIndex === -1) {
                    addTextNode('[' + closingTag + (closingAttr ? ('=' + closingAttr) : '') + (endedStartTag === -1 ? '' : ']'))
                    if (content) {
                        result.appendChild(parser.parse(content))
                    }
                    if (!openedTag) {
                        addTextNode('[/' + closingTag + ']')
                    }
                } else if (typeof tagInfo[tagIndex] === 'function') {
                    result.appendChild(tagInfo[tagIndex](closingAttr, content))
                } else {
                    let info = tagInfo[tagIndex] || []
                    let el = document.createElement(
                        info[0] || closingTag
                    )

                    let attributes = info[2]
                    if (attributes) {
                        for (let i in attributes) {
                            if (attributes.hasOwnProperty(i)) {
                                el.setAttribute(i, attributes[i])
                            }
                        }
                    }

                    let whitelistConfig = whitelist[closingTag]
                    let attribute

                    if (closingTag === 'img') {
                        attribute = closingAttr || content

                        if (!whitelistConfig || whitelistConfig.test(attribute)) {
                            el.setAttribute(info[1], attribute)
                        } else {
                            el = document.createTextNode('')
                        }
                    } else if (closingTag === 'url') {
                        attribute = closingAttr || content

                        if (!whitelistConfig || whitelistConfig.test(attribute)) {
                            el.setAttribute(info[1], attribute)
                            el.appendChild(parser.parse(content))
                        } else {
                            el = document.createTextNode('')
                        }
                    } else if (info[1]) {
                        el.setAttribute(info[1], closingAttr)
                        el.appendChild(parser.parse(content))
                    } else {
                        el.appendChild(parser.parse(content))
                    }
                    result.appendChild(el)
                }

                oldp = endedStartTag === -1 || openedTag ? text.length : text.indexOf(']', newp) + 1
                state = 0
            }
        } while (oldp < text.length)

        switch (state) {
            case 1:
                addTextNode('[')
                break
            case 2:
                addTextNode('[' + tagArr.pop())
                break
            case 3:
                addTextNode('[' + tagArr.pop() + '=' + attributeArr.pop())
                break
        }

        return result
    },
    parseForum: function (text) {
        const tags = ['b', 'i', 'u', 'size', 'color', 'list', '*', 'code', 'quote', 'url', 'img',
            ...(parser.flavor === 'phpbb' ? ['email'] :
                parser.flavor === 'mybb' ? ['s', 'font', 'align', 'email', 'video', 'php', 'hr'] :
                ['s', 'font', 'center', 'right', 'spoiler', 'table', 'tr', 'td',
            ...(parser.flavor === 'mal' ? ['justify', 'pre', 'yt', 'sub', 'sup', 'hr'] :
                ['left', 'email', 'media', 'ispoiler', 'icode', 'indent', 'th', 'heading', 'plain'])])]
        const result = document.createDocumentFragment()
        const stack = [{ content: result }]
        const tokens = /\[(\/?)([a-z]+|\*)([^\]]*)\]/gi
        let position = 0
        let match
        const appendText = text => {
            if (!text) return
            text.split('\n').forEach((line, index) => {
                if (index) stack[stack.length - 1].content.appendChild(document.createElement('br'))
                stack[stack.length - 1].content.appendChild(document.createTextNode(line))
            })
        }
        const close = () => {
            const frame = stack.pop()
            stack[stack.length - 1].content.appendChild(parser.forumTag(frame.tag, frame.arg, frame.content))
        }
        while ((match = tokens.exec(text))) {
            appendText(text.substring(position, match.index))
            position = tokens.lastIndex
            const tag = match[2].toLowerCase()
            const arg = match[3].trim()
            const invalidPhpbbArg = parser.flavor === 'phpbb' && !match[1] && (
                (tag === 'quote' && arg && !/^="[^"]+"$/.test(arg)) ||
                (tag === 'list' && arg && !/^=(?:1|a|A|i|I|disc|circle|square)$/.test(arg)) ||
                (tag === 'size' && (!/^=[+]?\d+$/.test(arg) || Number(arg.slice(1)) <= 0)) ||
                (tag === 'color' && !/^=(?:#[0-9a-f]{3}|#[0-9a-f]{6}|[a-z-]+)$/i.test(arg)) ||
                (tag === 'code' && arg && !/^=[a-z]+$/i.test(arg)) ||
                (['b', 'i', 'u', 'img', '*'].includes(tag) && arg))
            const invalidMybbArg = parser.flavor === 'mybb' && !match[1] && (
                (tag === 'align' && !/^=(?:left|center|right|justify)$/i.test(arg)) ||
                (tag === 'size' && !/^=(?:xx-small|x-small|small|medium|large|x-large|xx-large|[+-]?\d+)$/i.test(arg)) ||
                (tag === 'list' && arg && !/^=(?:1|a|A|i|I)$/.test(arg)) ||
                (tag === 'img' && arg && !/^(?:=[1-9]\d*x[1-9]\d*(?:\s+align=(?:left|right))?|align=(?:left|right))$/i.test(arg)) ||
                (['b', 'i', 'u', 's', 'code', 'php', 'hr', '*'].includes(tag) && arg))
            if (!tags.includes(tag) || (match[1] && arg) || (arg && !/^[=\s]/.test(match[3])) || invalidPhpbbArg || invalidMybbArg) {
                appendText(match[0])
                continue
            }
            if (match[1]) {
                if (tag === 'list' && stack[stack.length - 1].tag === '*') close()
                if (stack[stack.length - 1].tag === tag) close()
                else appendText(match[0])
            } else if (tag === 'hr') {
                stack[stack.length - 1].content.appendChild(document.createElement('hr'))
            } else if (['code', 'pre', 'icode', 'plain', 'php'].includes(tag) &&
                !(parser.flavor === 'xenforo' && ['code', 'icode'].includes(tag) && /^=(?:rich|"rich"|'rich')$/i.test(arg))) {
                const end = new RegExp('\\[/' + tag + '\\]', 'gi')
                end.lastIndex = position
                const closing = end.exec(text)
                if (!closing) {
                    appendText(match[0])
                    continue
                }
                const raw = text.substring(position, closing.index)
                if (tag === 'plain') {
                    appendText(raw)
                } else {
                    const content = document.createDocumentFragment()
                    content.appendChild(document.createTextNode(raw))
                    stack[stack.length - 1].content.appendChild(parser.forumTag(tag, arg, content))
                }
                position = tokens.lastIndex = end.lastIndex
            } else {
                if (tag === '*') {
                    if (stack[stack.length - 1].tag === '*') close()
                    if (stack[stack.length - 1].tag !== 'list') {
                        appendText(match[0])
                        continue
                    }
                }
                stack.push({ tag, arg, opening: match[0], content: document.createDocumentFragment() })
            }
        }
        appendText(text.substring(position))
        while (stack.length > 1) {
            const frame = stack.pop()
            stack[stack.length - 1].content.appendChild(document.createTextNode(frame.opening))
            stack[stack.length - 1].content.appendChild(frame.content)
        }
        return result
    },
    forumTag: function (tag, arg, content) {
        const unquote = value => value.replace(/^(["'])([\s\S]*)\1$/, '$2')
        const value = unquote(arg.replace(/^=/, ''))
        const xenforo = parser.flavor === 'xenforo'
        const phpbb = parser.flavor === 'phpbb'
        const mybb = parser.flavor === 'mybb'
        if ((['media', 'video'].includes(tag) && value.toLowerCase() !== 'youtube') ||
            (xenforo && tag === 'size' && !/^[1-7]$/.test(value)) ||
            (tag === 'heading' && !/^[1-3]$/.test(value))) {
            return document.createTextNode('[' + tag + arg + ']' + content.textContent + '[/' + tag + ']')
        }
        const ordered = phpbb || mybb ? ['1', 'a', 'A', 'i', 'I'].includes(value) : value === '1'
        let el = document.createElement(tag === '*' ? 'li' : tag === 'list' ? (ordered ? 'ol' : 'ul') :
            tag === 'quote' ? 'blockquote' : tag === 'url' || tag === 'email' ? 'a' :
            ['size', 'color', 'font'].includes(tag) ? 'span' :
            ['left', 'center', 'right', 'justify', 'indent', 'align'].includes(tag) ? 'div' :
            tag === 'spoiler' ? 'details' : ['yt', 'media', 'video'].includes(tag) ? 'iframe' :
            ['icode', 'php'].includes(tag) ? 'code' : tag === 'ispoiler' ? 'button' :
            tag === 'heading' ? 'h' + (Number(value) + 1) : tag)
        if (tag === 'list' && (phpbb || mybb) && value) {
            const styles = { '1': 'decimal', a: 'lower-alpha', A: 'upper-alpha', i: 'lower-roman', I: 'upper-roman',
                disc: 'disc', circle: 'circle', square: 'square' }
            el.style.listStyleType = styles[value]
        } else if (tag === 'size' && mybb) {
            el.style.fontSize = /^[+-]?\d+$/.test(value) ?
                Math.min(50, Math.max(1, Number(value))) + 'pt' : value.toLowerCase()
        } else if (tag === 'size' && /^\+?\d+(?:\.\d+)?$/.test(value) && Number(value) > 0) {
            el.style.fontSize = xenforo ? [9, 10, 12, 15, 18, 22, 26][Number(value) - 1] + 'px' :
                (phpbb ? Number(value) : value) + '%'
        } else if (tag === 'color') {
            el.style.color = value
        } else if (tag === 'font') {
            el.style.fontFamily = parser.flavor === 'mal' && value.toLowerCase() === 'fontawesome' ? 'Font Awesome 5 Free' : value
            if (parser.flavor === 'mal' && value.toLowerCase() === 'fontawesome') el.style.fontWeight = '900'
        } else if (tag === 'align') {
            el.style.textAlign = value.toLowerCase()
        } else if (['left', 'center', 'right', 'justify'].includes(tag)) {
            el.style.textAlign = tag
        } else if (tag === 'indent') {
            el.style.marginLeft = (/^[1-9]\d*$/.test(value) ? Number(value) : 1) * 30 + 'px'
        } else if (tag === 'code' || tag === 'icode' || tag === 'php') {
            if (tag === 'icode') el.classList.add('inline-code')
            if (tag === 'php') el.setAttribute('data-language', 'PHP')
            else if (value && value.toLowerCase() !== 'rich') el.setAttribute('data-language', value)
        } else if (tag === 'ispoiler') {
            el.type = 'button'
            el.className = 'inline-spoiler'
            el.setAttribute('aria-expanded', 'false')
            el.setAttribute('aria-label', 'Show spoiler')
            el.onclick = function () {
                const revealed = el.classList.toggle('revealed')
                el.setAttribute('aria-expanded', String(revealed))
                if (revealed) el.removeAttribute('aria-label')
                else el.setAttribute('aria-label', 'Show spoiler')
            }
        } else if (tag === 'quote' && value) {
            const author = document.createElement('div')
            author.className = 'quote-author'
            const name = mybb ? arg.slice(1).replace(/\s+(?:pid|dateline)=(?:'[^']*'|"[^"]*"|\S+).*$/i, '') : value
            author.textContent = unquote(xenforo ? name.split(/,\s*(?:post|member):/)[0] :
                phpbb || mybb ? name : name.replace(/\s+message=\d+$/, '')) + (phpbb || mybb ? ' wrote:' : ' said:')
            el.appendChild(author)
        } else if (tag === 'spoiler') {
            const summary = document.createElement('summary')
            summary.textContent = value || (parser.flavor === 'mal' ? 'spoiler' : 'Show spoiler')
            el.appendChild(summary)
        } else if (tag === 'url') {
            let url = value || content.textContent
            if ((phpbb || mybb) && /^www\.[^\s/]+/i.test(url)) url = 'http://' + url
            if (whitelist.url.test(url)) {
                el.setAttribute('href', url)
                el.setAttribute('rel', 'noopener noreferrer')
            } else if (parser.flavor === 'mal') {
                const raw = document.createDocumentFragment()
                raw.appendChild(document.createTextNode('[url' + arg + ']'))
                raw.appendChild(content)
                raw.appendChild(document.createTextNode('[/url]'))
                return raw
            }
        } else if (tag === 'email') {
            const email = value || content.textContent
            if (/^[^\s@<>?&#]+@[^\s@<>?&#]+\.[^\s@<>?&#]+$/.test(email)) el.setAttribute('href', 'mailto:' + email)
        } else if (tag === 'img') {
            const url = content.textContent.trim()
            if (!whitelist.img.test(url)) return document.createTextNode(url)
            el.src = url
            el.alt = ''
            const dimensions = /^=(\d+)x(\d+)(?:\s+align=(?:left|right))?$/i.exec(arg)
            if (dimensions) {
                el.width = Number(dimensions[1])
                el.height = Number(dimensions[2])
            }
            const attributes = /(?:^|\s)(align|width|height|alt|title)=("[^"]*"|'[^']*'|[^\s]+)/gi
            let attribute
            while ((attribute = attributes.exec(arg))) {
                const name = attribute[1].toLowerCase()
                const value = unquote(attribute[2])
                if (name === 'align' && ['left', 'right'].includes(value)) el.style.cssFloat = value
                else if (['width', 'height'].includes(name) && /^\d+$/.test(value)) el.setAttribute(name, value)
                else if (name === 'alt' || name === 'title') el.setAttribute(name, value)
            }
            return el
        } else if (tag === 'yt' || tag === 'media' || tag === 'video') {
            let id = content.textContent.trim()
            const original = id
            if (tag === 'video') {
                let url
                try {
                    url = new URL(id)
                } catch (error) {
                    if (!(error instanceof TypeError)) throw error
                    return document.createTextNode('[' + tag + arg + ']' + id + '[/' + tag + ']')
                }
                const host = url.hostname.toLowerCase()
                if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password ||
                    !['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be', 'www.youtu.be'].includes(host)) {
                    return document.createTextNode('[' + tag + arg + ']' + id + '[/' + tag + ']')
                }
                id = host.endsWith('youtu.be') ? url.pathname.slice(1) :
                    url.searchParams.get('v') || (url.hash.startsWith('#!v=') ? url.hash.slice(4).split('&')[0] : '')
            }
            if (!/^[\w-]{11}$/.test(id)) return document.createTextNode('[' + tag + arg + ']' + original + '[/' + tag + ']')
            el.src = 'https://www.youtube-nocookie.com/embed/' + id + (mybb ? '' : '?rel=1')
            el.title = 'YouTube video'
            el.loading = 'lazy'
            el.setAttribute('allowfullscreen', '')
            return el
        }
        if (tag === 'list' && mybb && !content.querySelector('li') && content.textContent.trim()) {
            const item = document.createElement('li')
            item.appendChild(content)
            el.appendChild(item)
        } else if (tag === 'spoiler' && parser.flavor === 'mal') {
            const body = document.createElement('div')
            body.className = 'spoiler-body'
            body.appendChild(content)
            el.appendChild(body)
        } else {
            el.appendChild(content)
        }
        return el
    },
    updateFlavor: function () {
        const mal = parser.flavor === 'mal'
        const xenforo = parser.flavor === 'xenforo'
        const phpbb = parser.flavor === 'phpbb'
        const mybb = parser.flavor === 'mybb'
        document.getElementById('bbcode-flavor').value = parser.flavor
        parser.output.classList.toggle('mal-preview', mal)
        parser.output.classList.toggle('xenforo-preview', xenforo)
        parser.output.classList.toggle('phpbb-preview', phpbb)
        parser.output.classList.toggle('mybb-preview', mybb)
        const malSize = localStorage.malSize === 'true' ? 'forum' :
            ['forum', 'messages'].includes(localStorage.malSize) ? localStorage.malSize : 'full'
        const malSizeSwitcher = document.getElementById('mal-size')
        malSizeSwitcher.hidden = !mal
        malSizeSwitcher.querySelectorAll('button').forEach(button => {
            button.setAttribute('aria-pressed', String(button.value === malSize))
        })
        parser.output.classList.toggle('mal-size', mal && malSize !== 'full')
        parser.output.classList.toggle('mal-forum', mal && malSize === 'forum')
        parser.output.classList.toggle('mal-messages', mal && malSize === 'messages')
        document.querySelectorAll('[data-standard-only]').forEach(el => el.disabled = parser.flavor !== 'standard')
        document.querySelectorAll('[data-no-xenforo], [data-no-phpbb], [data-no-mybb]').forEach(el => {
            el.disabled = (xenforo && el.hasAttribute('data-no-xenforo')) ||
                (phpbb && el.hasAttribute('data-no-phpbb')) || (mybb && el.hasAttribute('data-no-mybb'))
        })
        const sizes = document.querySelector('select[name="size"]').options
        const values = mal || phpbb ? ['50', '150', '200'] : xenforo ? ['1', '5', '7'] :
            mybb ? ['small', 'large', 'xx-large'] : ['1', '7', '14']
        values.forEach((value, index) => {
            sizes[index + 1].value = value
        })
    },
    setMalSize: function (size) {
        if (!['full', 'forum', 'messages'].includes(size)) throw new Error('Unknown MAL preview size: ' + size)
        localStorage.malSize = size
        parser.updateFlavor()
    },
    setFlavor: function (flavor) {
        if (!['standard', 'mal', 'xenforo', 'phpbb', 'mybb'].includes(flavor)) throw new Error('Unknown BBCode flavor: ' + flavor)
        parser.flavor = flavor
        localStorage.bbcodeFlavor = parser.flavor
        parser.updateFlavor()
        parser.preview(parser.input.value)
    },
    preview: function (content) {
        const scroll = parser.output.scrollTop
        const horizontalScroll = parser.output.scrollLeft
        const result = parser.parse(parser.flavor !== 'standard' ? content : content.trim())
        parser.output.innerHTML = ''
        if (parser.flavor === 'mal') {
            const wrapper = document.createElement('div')
            wrapper.className = 'mal-preview-content'
            wrapper.appendChild(result)
            parser.output.appendChild(wrapper)
        } else {
            parser.output.appendChild(result)
        }
        if (parser.flavor === 'standard') {
            // hack for lists
            parser.output.innerHTML = parser.output.innerHTML.replace(/<li><\/li>/g, '<li>')
        }
        parser.output.scrollTop = scroll
        parser.output.scrollLeft = horizontalScroll
        parser.characters.innerText = parser.output.innerText.length
        parser.count()
    },
    smartSymbols: function () {
        if (parser.flavor === 'standard' && localStorage.autoformat === 'true') {
            let str = parser.input.value.replace('--', '—').replace('...', '…')
            str = str.replace(/(^')|((([\s{\[\(>]')|([\s>]"'))(?!([^<])*?>)(?!<script[^>]*?>)(?![^<]*?<\/script>|$))/gi,
                function ($1$2) {
                    return $1$2.replace(/'/g, "\u2018");
                }
            )
    
            str = str.replace(/'(?!([^<])*?>)(?!<script[^>]*?>)(?![^<]*?<\/script>|$)/gi, "\u2019")
    
            str = str.replace(/(^")|((([\s{\[\(>]")|([\s>]'"))(?!([^<])*?>)(?!<script[^>]*?>)(?![^<]*?<\/script>|$))/gi,
                function ($1$2) {
                    return $1$2.replace('"', "\u201c");
                }
            )
    
            str = str.replace(/"(?!([^<])*?>)(?!<script[^>]*?>)(?![^<]*?<\/script>|$)/g, "\u201d");
    
            return str
        } else {
            return parser.input.value
        }
    },
    getDrafts: function (id) {
        let documents = localStorage.documents
        if (documents) {
            documents = JSON.parse(documents)
            if (id) {
                const data = documents.find(doc => doc.id == id)
                return data
            } else {
                return documents
            }
        }

        return []
    },
    uuid: function () {
        return ([1e7] + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, c =>
            (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16)
        )
    },
    render: function (type) {
        let id = 'draft-' + parser.uuid()
        const url = new URLSearchParams(window.location.search)
        let drafts = parser.getDrafts()
        if (url.has('id')) {
            id = url.get('id')
            const draft = parser.getDrafts(id)
            if (draft && draft.content && typeof type === 'boolean') {
                parser.input.value = draft.content
            }
        } else if (drafts.length > 0 && typeof type === 'boolean') {
            const data = drafts[0]
            id = data.id
            parser.input.value = data.content || ''
        } else if (typeof type === 'boolean') {
            parser.output.innerHTML = parser.input.value = defaultContent
        }

        const selection = parser.input.selectionEnd
        const initialInput = parser.input.value.length
        const content = parser.input.value = parser.smartSymbols()
        parser.input.selectionEnd = selection + (parser.input.value.length - initialInput)
        parser.preview(content)

        let currDraft = drafts.find(d => d.id == id)
        drafts = drafts.filter(d => d.id != id)
        let data = {
            ...currDraft,
            id,
            content,
            saved: false,
        }

        drafts = [data, ...drafts]

        localStorage.setItem('documents', JSON.stringify(drafts))
        history.replaceState('', "BBCode Live Editor", "?id=" + id)
    },
    count: function () {
        var _z = 0,
            _words = parser.output.innerText.split(/\s/g);
        for (var i = 0; i < _words.length; i++) {
            if (_words[i].length >= 1) _z++;
        }
        parser.words.innerText = _z + " word" + (_z == 1 ? "" : "s");
    },
    init: function () {
        parser.updateFlavor()
        parser.input.oninput = parser.render

        let inputScrollSync = false
        let outputScrollSync = false

        parser.input.onscroll = function () {
            if (!inputScrollSync) {
                const previousScroll = parser.output.scrollTop
                outputScrollSync = true
                parser.output.scrollTop = this.scrollTop
                if (parser.output.scrollTop === previousScroll) outputScrollSync = false
            }
            inputScrollSync = false
        }

        parser.output.onscroll = function () {
            if (!outputScrollSync) {
                const previousScroll = parser.input.scrollTop
                inputScrollSync = true
                parser.input.scrollTop = this.scrollTop
                if (parser.input.scrollTop === previousScroll) inputScrollSync = false
            }
            outputScrollSync = false
        }

        parser.render(true)

        
    }
}