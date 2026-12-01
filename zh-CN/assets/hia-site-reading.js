/**
 * @file
 * @lang zh-CN 当前生成参考站的只读阅读增强，查询留在本地，偏好仅在本页生效。
 * @lang en Read-only enhancement for this generated reference site, with local queries and page-only preferences.
 */
(() => {
    // <lang><zh-CN>只消费本页受控消息和现有目录，状态不进入Cookie或存储。</zh-CN><en>Consume controlled page messages and the existing directory, with no cookie/storage state.</en></lang>
    const root = document.documentElement;
    const script = document.querySelector('[data-hia-reading-messages]');
    const messages = JSON.parse(script.dataset.hiaReadingMessages);
    const pages = new Map(JSON.parse(script.dataset.hiaReadingPages).map(entry => [entry.id, entry]));
    const directory = document.querySelector('.hia-site-directory');
    const ui = document.querySelector('[data-hia-ui-locale-control]');
    const query = document.getElementById('hia-reading-query');
    const results = document.querySelector('[data-hia-reading-results]');
    const text = id => messages[id]?.[(ui?.value || root.lang) === 'zh-CN' ? 0 : 1] || id;
    const mobile = matchMedia('(max-width:800px)');
    const synchronizeDirectory = () => { if (directory)
        directory.open = !mobile.matches; };
    synchronizeDirectory();
    mobile.addEventListener('change', synchronizeDirectory);
    root.dataset.hiaReadingReady = 'true';
    /**
     * @lang zh-CN 在独立生成器已声明的同页语言目标上保留当前真实锚点；显式目标片段优先，未知片段不传播。
     * @lang en Preserve the current real anchor on independent generators' declared same-page locale targets, honoring explicit target fragments and excluding unknown fragments.
     */
    function synchronizeNativeLocaleFragments() {
        // <lang><zh-CN>片段只用于本页ID查找，不作为选择器、HTML或代码执行。</zh-CN><en>Use the fragment only for local ID lookup, never as a selector, HTML or executable code.</en></lang>
        let anchor;
        try { anchor = decodeURIComponent(location.hash.slice(1)); }
        catch { anchor = undefined; }
        for (const link of document.querySelectorAll('[data-hia-site-language]:not([data-hia-site-hrefs]),[data-hia-site-current]')) {
            // <lang><zh-CN>缓存原始对应页，连续切换片段时清除旧片段；交互Portal另用条目身份同步。</zh-CN><en>Cache the original counterpart so fragment changes clear stale fragments; interactive Portals use their separate entry-identity synchronizer.</en></lang>
            const target = new URL(link.dataset.hiaSiteNativeTarget || (link.dataset.hiaSiteNativeTarget = link.getAttribute('href')), document.baseURI);
            if (!target.hash && anchor && document.getElementById(anchor)) target.hash = location.hash;
            link.href = target.href;
        }
    }
    synchronizeNativeLocaleFragments();
    window.addEventListener('hashchange', synchronizeNativeLocaleFragments);
    // <lang><zh-CN>阅读设置从本页构建默认开始，不继承其它站点的持久化主题。</zh-CN><en>Start settings from this page's build default rather than another site's persisted theme.</en></lang>
    root.dataset.hiaScheme = script.dataset.hiaReadingInitialScheme;
    root.dataset.hiaSkin = script.dataset.hiaReadingInitialSkin;
    document.querySelector('[data-hia-reading-scheme]').value = root.dataset.hiaScheme;
    for (const button of document.querySelectorAll('[data-hia-reading-dialog]'))
        button.addEventListener('click', () => {
            const dialog = document.getElementById('hia-reading-' + button.dataset.hiaReadingDialog);
            if (dialog && !dialog.open) {
                dialog.showModal();
                if (dialog.id.endsWith('search')) {
                    query.focus();
                    search();
                }
            }
        });
    for (const button of document.querySelectorAll('[data-hia-reading-close]'))
        button.addEventListener('click', () => button.closest('dialog').close());
    document.addEventListener('keydown', event => {
        // <lang><zh-CN>搜索输入可能先消费Escape清空文本；显式关闭当前模态并沿原生close恢复焦点。</zh-CN><en>A search input may consume Escape to clear text first; explicitly close the current modal and retain native focus restoration.</en></lang>
        if (event.key === 'Escape') {
            const dialog = document.querySelector('dialog[open]');
            if (dialog) {
                event.preventDefault();
                dialog.close();
            }
            return;
        }
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
            event.preventDefault();
            const dialog = document.getElementById('hia-reading-search');
            // <lang><zh-CN>保持单一模态，快捷键不会在设置上再叠一层检索。</zh-CN><en>Keep one modal active so the shortcut cannot stack search over settings.</en></lang>
            if (document.querySelector('dialog[open]') && !dialog.open)
                return;
            if (!dialog.open)
                dialog.showModal();
            query.focus();
            search();
        }
    });
    /**
     * @lang zh-CN 返回当前可见目录节点，缺少选中节点时复用首个可见控件，避免隐藏桌面摘要吞掉焦点。
     * @lang en Return to the visible current directory node, falling back to its first visible control instead of the hidden desktop summary.
     */
    function focusReadingDirectory(event) {
        // <lang><zh-CN>取消原生片段跳转，防止随后覆盖显式焦点或丢失当前条目地址。</zh-CN><en>Cancel native fragment navigation so it cannot overwrite explicit focus or discard the current entry address.</en></lang>
        event.preventDefault();
        document.getElementById('hia-reading-search').close();
        directory.open = true;
        // <lang><zh-CN>当前真实树节点优先，回退遍历保留普通目录与独立输出的可用控件。</zh-CN><en>Prefer the actual current tree node, with visible ordinary controls supporting other directory outputs.</en></lang>
        const current = directory.querySelector('[data-hia-project-tree] [aria-current="page"]');
        const target = current?.getClientRects().length ? current : Array.from(directory.querySelectorAll('summary,button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled)')).find(control => control.getClientRects().length);
        target?.scrollIntoView({block:'nearest', inline:'nearest'});
        target?.focus({preventScroll:true});
    }
    document.querySelector('[data-hia-reading-directory]').addEventListener('click', focusReadingDirectory);
    for (const name of ['scheme', 'wrap', 'lines'])
        document.querySelector('[data-hia-reading-' + name + ']').addEventListener('change', event => {
            if (name === 'scheme')
                root.dataset.hiaScheme = event.target.value;
            else
                root.dataset['hiaReading' + name[0].toUpperCase() + name.slice(1)] = event.target.value;
        });
    // <lang><zh-CN>检索只使用同一生成根的索引，序号防止慢响应覆盖较新的查询；失败与空结果分开。</zh-CN><en>Search only the same generated root; a sequence prevents stale responses, separating failures from empty results.</en></lang>
    let indexPromise;
    let sequence = 0;
    /**
     * @lang zh-CN 读取当前生成根的受限索引，渲染最多200个匹配；过期响应不覆盖新查询。
     * @lang en Reads the current generated root's bounded index and renders up to 200 matches without allowing stale responses to overwrite newer queries.
     */
    async function search() {
        const current = ++sequence;
        results.textContent = text('site.reading.loading');
        try {
            if (!indexPromise)
                indexPromise = fetch(script.dataset.hiaReadingStatic || 'search/index.json', { credentials: 'omit', signal: AbortSignal.timeout(10000) }).then(response => {
                    if (!response.ok)
                        throw new Error('index');
                    return response.json();
                }).then(value => { if (!Array.isArray(value.entries))
                    throw new Error('index'); return value.entries; });
            const entries = await indexPromise;
            if (current !== sequence)
                return;
            const value = query.value.trim().toLowerCase();
            const matches = entries.filter(entry => String(entry.searchText || '').toLowerCase().includes(value)).slice(0, 200);
            results.replaceChildren();
            for (const entry of matches) {
                const link = document.createElement('a');
                // <lang><zh-CN>静态生成器按真实页面跳转，通用Portal继续沿原条目事件路径。</zh-CN><en>Static generators navigate to actual pages; the generic Portal retains its original entry-event path.</en></lang>
                if (script.dataset.hiaReadingStatic) {
                    const base = new URL(script.dataset.hiaReadingBase || './', location.href);
                    const target = new URL(entry.localePages?.[root.lang] || entry.page, base);
                    if (target.origin !== base.origin || !target.pathname.startsWith(base.pathname))
                        throw new Error('index');
                    link.href = target.href;
                } else link.href = '#entry=' + encodeURIComponent(entry.id);
                link.textContent = entry.name + ' · ' + entry.kind;
                // <lang><zh-CN>选择沿用树的成功后replaceState；普通href保留复制/新窗口路径，不额外制造无法恢复的历史项。</zh-CN><en>Selection reuses the tree's post-success replaceState; ordinary hrefs retain copy/new-window paths without creating unrestorable history entries.</en></lang>
                link.addEventListener('click', event => { document.getElementById('hia-reading-search').close(); if (!script.dataset.hiaReadingStatic) { event.preventDefault(); document.dispatchEvent(new CustomEvent('hia:site-entry', { detail: entry.id })); } });
                results.append(link);
            }
            if (!matches.length)
                results.textContent = text('site.reading.empty');
        }
        catch {
            if (current === sequence) {
                indexPromise = undefined;
                results.textContent = text('site.reading.error');
            }
        }
    }
    query.addEventListener('input', search);
    /**
     * @lang zh-CN 顶部语言切换仅在实际生成对应页存在时携带当前条目；首页恢复原始目标，缺对应语言禁用链接。
     * @lang en Header language switching carries the current entry only when its generated counterpart exists, restoring original roots on the index and disabling absent counterparts.
     */
    function synchronizeLocaleLinks(entry) {
        // <lang><zh-CN>原根目标独立缓存，避免条目或界面语言连续切换累积片段；独立宿主的静态链接保持原职责。</zh-CN><en>Cache original roots separately to prevent fragment accumulation across entry or UI-language changes; independent hosts retain their static-link responsibilities.</en></lang>
        for (const link of document.querySelectorAll('[data-hia-site-language][data-hia-site-hrefs]')) {
            const roots = JSON.parse(link.dataset.hiaSiteLocaleRoots || (link.dataset.hiaSiteLocaleRoots = link.dataset.hiaSiteHrefs));
            // <lang><zh-CN>实际页面目录是对应关系证据，不根据文件名猜译文；目标根始终来自已验证的导航输入。</zh-CN><en>The actual page directory proves counterparts without inferring translations from names; target roots always come from validated navigation input.</en></lang>
            const targets = Object.fromEntries(Object.entries(roots).map(([locale, target]) => [locale, entry && entry.localePages?.[locale === 'zh-CN' ? 'en' : 'zh-CN'] ? target + '#entry=' + encodeURIComponent(entry.id) : target]));
            link.dataset.hiaSiteHrefs = JSON.stringify(targets);
            const locale = ui?.value || root.lang;
            if (entry && !entry.localePages?.[locale === 'zh-CN' ? 'en' : 'zh-CN']) {
                link.removeAttribute('href');
                link.setAttribute('aria-disabled', 'true');
            } else {
                link.removeAttribute('aria-disabled');
                link.href = targets[locale];
            }
        }
    }
    /**
     * @lang zh-CN 当前版本链接保留已生成条目身份；其它版本仍由宿主显式路由决定。
     * @lang en Retain the generated entry identity on current-version links while other versions keep explicit host routing.
     */
    function synchronizeCurrentVersionEntry(entry) {
        for (const link of document.querySelectorAll('.hia-site-version-menu a[aria-current="true"][data-hia-site-hrefs],.hia-site-mobile a[aria-current="true"][data-hia-site-hrefs]')) {
            // <lang><zh-CN>原始根不随界面语言切换累积片段，目录恢复时回到同语言根。</zh-CN><en>Original roots never accumulate fragments across UI-language changes, and returning to the index restores the same-locale root.</en></lang>
            const roots = JSON.parse(link.dataset.hiaSiteVersionRoots || (link.dataset.hiaSiteVersionRoots = link.dataset.hiaSiteHrefs));
            const targets = Object.fromEntries(Object.entries(roots).map(([locale, target]) => [locale, entry?.localePages?.[locale] ? target + '#entry=' + encodeURIComponent(entry.id) : target]));
            link.dataset.hiaSiteHrefs = JSON.stringify(targets);
            link.href = targets[ui?.value || root.lang];
        }
    }
    // <lang><zh-CN>每次实际条目切换后只建立真实锚点；目录位于正文外，避免改变正文语言块。</zh-CN><en>After actual entry changes, build real anchors outside prose, preserving content-language blocks.</en></lang>
    /**
     * @lang zh-CN 从当前真实小节建立页内目录，其普通链接保留可直接打开的静态对应页。
     * @lang en Builds an outline from actual current sections, retaining directly openable static counterparts in ordinary links.
     */
    function outline() {
        const article = document.querySelector('[data-hia-project-content]');
        // <lang><zh-CN>普通浏览器没有文件定位宿主，禁用纯请求控件；同源公开源码链接继续可用。</zh-CN><en>A standalone browser has no file-navigation host, so disable request-only controls while retaining public same-origin source links.</en></lang>
        if (window.parent === window)
            for (const button of article?.querySelectorAll('[data-hia-open-request]') || []) {
                button.disabled = true;
                button.title = text('site.reading.host');
            }
        // <lang><zh-CN>父级静态页承载整组小节，语言与版本单独跟随实际选择的成员身份。</zh-CN><en>The containing static page owns the complete section group, while language/version follow the actual selected member identity.</en></lang>
        const containingEntry = pages.get(article?.querySelector('article[id]')?.id);
        const entry = pages.get(article?.dataset.hiaReadingEntry) || containingEntry;
        synchronizeLocaleLinks(entry);
        synchronizeCurrentVersionEntry(entry);
        const staticPage = script.dataset.hiaReadingStatic ? '' : containingEntry?.localePages?.[ui?.value] || containingEntry?.page || 'pages/index.html';
        const sections = article?.querySelectorAll('[data-hia-topic-section][id], [data-hia-reading-section][id]') || [];
        for (const nav of document.querySelectorAll('[data-hia-reading-outline]')) {
            nav.replaceChildren();
            for (const section of sections) {
                const heading = section.querySelector(':scope > h3, :scope > summary');
                if (!heading)
                    continue;
                const link = document.createElement('a');
                link.href = staticPage + '#' + encodeURIComponent(section.id);
                link.textContent = heading.textContent;
                link.addEventListener('click', event => {
                    event.preventDefault();
                    // <lang><zh-CN>原生details由summary承担焦点，details不加负tabindex，保留展开内容的顺序键盘访问。</zh-CN><en>Native details delegate focus to their summary without negative tabindex on details, preserving sequential keyboard access to expanded contents.</en></lang>
                    if (section.tagName === 'DETAILS') section.open = true;
                    const focusTarget = section.tagName === 'DETAILS' ? section.querySelector(':scope > summary') : section;
                    section.scrollIntoView({ block: 'start' });
                    focusTarget?.focus({ preventScroll: true });
                });
                nav.append(link);
            }
        }
        for (const block of article?.querySelectorAll('.hia-signature') || []) {
            if (block.previousElementSibling?.matches('[data-hia-reading-copy]'))
                continue;
            const button = document.createElement('button');
            button.type = 'button';
            button.dataset.hiaReadingCopy = '';
            button.dataset.hiaUiMessage = 'site.reading.copy';
            button.textContent = text('site.reading.copy');
            button.addEventListener('click', async () => { try {
                await navigator.clipboard.writeText(block.textContent);
                button.dataset.hiaUiMessage = 'site.reading.copied';
            }
            catch {
                button.dataset.hiaUiMessage = 'site.reading.manualcopy';
            } button.textContent = text(button.dataset.hiaUiMessage); });
            block.before(button);
        }
    }
    document.addEventListener('hia:site-content', outline);
    ui?.addEventListener('change', outline);
    outline();
})();