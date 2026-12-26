/**
 * JSON-Driven Portfolio Detail Renderer
 * Renders any project in data/portfolio-details.json into pages/detail-portfolio.html
 * using the ?project=<slug> query parameter.
 */
(function () {
	'use strict';

	var basePath = document.body.getAttribute('data-base-path') || '';

	function escapeAttr(str) {
		return String(str || '')
			.replace(/&/g, '&amp;')
			.replace(/"/g, '&quot;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;');
	}

	function resolvePath(url) {
		if (!url) return '';
		var s = String(url);
		if (
			s.charAt(0) === '#' ||
			s.charAt(0) === '/' ||
			/^(https?:|mailto:|tel:|data:)/i.test(s)
		) {
			return s;
		}
		return basePath + s;
	}

	function resolveProjectSlug() {
		var params = new URLSearchParams(window.location.search);
		return params.get('project') || document.body.getAttribute('data-project') || 'whee-pos';
	}

	function renderTopOverview(project) {
		var hero = project.hero || {};
		var info = project.projectInfo || {};
		var paragraphsHtml = (info.paragraphs || [])
			.map(function (p) { return '<p>' + p + '</p>'; })
			.join('');

		var metaHtml = (info.meta || [])
			.map(function (m) {
				var valHtml = m.href
					? '<a href="' + escapeAttr(resolvePath(m.href)) + '">' + m.value + '</a>'
					: m.value;
				return (
					'<li><span><i class="' + escapeAttr(m.icon) + '"></i>' +
					m.label + '</span> ' + valHtml + '</li>'
				);
			})
			.join('');

		var mailSubject = encodeURIComponent(project.pageTitle || 'Portfolio Case Study');
		var heroSrc = resolvePath(hero.src);
		var heroLightbox = resolvePath(hero.lightboxSrc || hero.src);

		return (
			'<div class="row">' +
				'<div class="col-lg-8 portfolio-single-image">' +
					'<div class="pf-hero-media">' +
						'<a href="' + escapeAttr(heroLightbox) + '" data-lightbox="image" title="' + escapeAttr(hero.caption || project.pageTitle) + '" id="hero-main-lightbox">' +
							'<img src="' + escapeAttr(heroSrc) + '" alt="' + escapeAttr(hero.alt || project.pageTitle) + '">' +
							'<span class="pf-zoom-badge"><i class="icon-line-zoom-in"></i> Click to enlarge</span>' +
						'</a>' +
					'</div>' +
				'</div>' +
				'<div class="col-lg-4 portfolio-single-content">' +
					'<div class="fancy-title title-bottom-border">' +
						'<h2>' + (info.heading || 'Project Info:') + '</h2>' +
					'</div>' +
					paragraphsHtml +
					'<div class="line"></div>' +
					'<ul class="portfolio-meta bottommargin-sm">' +
						metaHtml +
					'</ul>' +
					'<div class="si-share d-flex justify-content-between align-items-center">' +
						'<span>Share:</span>' +
						'<div>' +
							'<a href="#" class="social-icon si-borderless si-facebook" aria-label="Share on Facebook"><i class="icon-facebook"></i><i class="icon-facebook"></i></a>' +
							'<a href="#" class="social-icon si-borderless si-twitter" aria-label="Share on Twitter"><i class="icon-twitter"></i><i class="icon-twitter"></i></a>' +
							'<a href="#" class="social-icon si-borderless si-pinterest" aria-label="Share on Pinterest"><i class="icon-pinterest"></i><i class="icon-pinterest"></i></a>' +
							'<a href="#" class="social-icon si-borderless si-gplus" aria-label="Share on Google"><i class="icon-gplus"></i><i class="icon-gplus"></i></a>' +
							'<a href="#" class="social-icon si-borderless si-rss" aria-label="RSS Feed"><i class="icon-rss"></i><i class="icon-rss"></i></a>' +
							'<a href="mailto:?subject=' + mailSubject + '" class="social-icon si-borderless si-email3" aria-label="Share via Email"><i class="icon-email3"></i><i class="icon-email3"></i></a>' +
						'</div>' +
					'</div>' +
				'</div>' +
			'</div>'
		);
	}

	function renderOutcomeImpact(outcome) {
		if (!outcome || !outcome.stats || !outcome.stats.length) return '';

		var statsHtml = outcome.stats
			.map(function (s) {
				var focusHtml = s.focus ? '<span class="pf-stat-focus">' + s.focus + '</span>' : '';
				return (
					'<div class="pf-stat-card">' +
						'<div class="pf-stat-value">' + s.value + '</div>' +
						focusHtml +
						'<p class="pf-stat-label">' + s.description + '</p>' +
					'</div>'
				);
			})
			.join('');

		var leadHtml = outcome.lead ? '<p class="pf-section-lead">' + outcome.lead + '</p>' : '';

		return (
			'<div id="case-study-details" class="pf-section-block">' +
				'<div class="fancy-title title-bottom-border">' +
					'<h3>' + (outcome.heading || 'Outcome &amp; Impact:') + '</h3>' +
				'</div>' +
				leadHtml +
				'<div class="pf-stats-grid">' + statsHtml + '</div>' +
			'</div>'
		);
	}

	function renderSolutionExtras(item) {
		var html = '';
		if (item.solutionBullets && item.solutionBullets.length) {
			html += '<ul class="pf-psr-list">' +
				item.solutionBullets.map(function (b) { return '<li>' + b + '</li>'; }).join('') +
				'</ul>';
		}
		if (item.statusTags && item.statusTags.length) {
			html += '<div class="pf-status-row">' +
				item.statusTags.map(function (t) {
					return '<span class="pf-status-tag pf-status-' + escapeAttr(t.tone) + '">' + t.label + '</span>';
				}).join('') +
				'</div>';
		}
		return html;
	}

	function renderPsrGrid(item) {
		return (
			'<div class="pf-psr-grid">' +
				'<div class="pf-psr-box">' +
					'<span class="pf-psr-label">Problem</span>' +
					'<p class="pf-psr-text">' + item.problem + '</p>' +
				'</div>' +
				'<div class="pf-psr-box">' +
					'<span class="pf-psr-label">Solution</span>' +
					'<p class="pf-psr-text">' + item.solution + '</p>' +
					renderSolutionExtras(item) +
				'</div>' +
				'<div class="pf-psr-box pf-psr-box-result">' +
					'<span class="pf-psr-label">Result</span>' +
					'<p class="pf-psr-text">' + item.result + '</p>' +
				'</div>' +
			'</div>'
		);
	}

	function renderCaseStudyItem(item, index) {
		var layout = item.layout || 'wide';
		var itemId = escapeAttr(item.id || ('feature-' + (index + 1)));
		var dualId = 'dual-' + itemId;

		if (layout === 'dual') {
			var web = item.webImage || {};
			var mob = item.mobileImage || {};
			var webSrc = resolvePath(web.src);
			var mobSrc = resolvePath(mob.src);
			var tabs = item.tabLabels || {};
			var splitLabel = tabs.split || 'Split View';
			var leftLabel = tabs.left || 'Web';
			var rightLabel = tabs.right || 'Mobile';
			var leftIcon = tabs.leftIcon || 'icon-line-monitor';
			var rightIcon = tabs.rightIcon || 'icon-line-smartphone';
			var dualClass = 'pf-dual-screens' + (item.equalColumns ? ' pf-dual-equal' : '');
			return (
				'<article class="pf-feature-item" id="' + itemId + '">' +
					'<div class="pf-feature-head">' +
						'<div>' +
							'<span class="pf-feature-kicker">' + item.kicker + '</span>' +
							'<h4 class="pf-feature-title">' + item.title + '</h4>' +
						'</div>' +
						'<div class="pf-view-tabs" role="tablist" aria-label="' + escapeAttr(item.title) + ' View Switcher">' +
							'<button type="button" class="pf-view-btn is-active" data-target="' + dualId + '" data-view="both"><i class="icon-line-layers"></i> ' + splitLabel + '</button>' +
							'<button type="button" class="pf-view-btn" data-target="' + dualId + '" data-view="web"><i class="' + escapeAttr(leftIcon) + '"></i> ' + leftLabel + '</button>' +
							'<button type="button" class="pf-view-btn" data-target="' + dualId + '" data-view="mobile"><i class="' + escapeAttr(rightIcon) + '"></i> ' + rightLabel + '</button>' +
						'</div>' +
					'</div>' +
					renderPsrGrid(item) +
					'<div class="pf-screen-stage" data-lightbox="gallery">' +
						'<div class="' + dualClass + '" id="' + dualId + '" data-active-view="both">' +
							'<figure class="pf-screen-figure pf-screen-web">' +
								'<a href="' + escapeAttr(webSrc) + '" data-lightbox="gallery-item" title="' + escapeAttr(web.title || item.title) + '">' +
									'<img src="' + escapeAttr(webSrc) + '" alt="' + escapeAttr(web.alt || item.title) + '">' +
								'</a>' +
								(web.caption ? '<figcaption class="pf-screen-caption">' + web.caption + '</figcaption>' : '') +
							'</figure>' +
							'<figure class="pf-screen-figure pf-screen-mobile">' +
								'<a href="' + escapeAttr(mobSrc) + '" data-lightbox="gallery-item" title="' + escapeAttr(mob.title || item.title) + '">' +
									'<img src="' + escapeAttr(mobSrc) + '" alt="' + escapeAttr(mob.alt || item.title) + '">' +
								'</a>' +
								(mob.caption ? '<figcaption class="pf-screen-caption">' + mob.caption + '</figcaption>' : '') +
							'</figure>' +
						'</div>' +
					'</div>' +
				'</article>'
			);
		}

		if (layout === 'split') {
			var img = item.image || {};
			var splitSrc = resolvePath(img.src);
			return (
				'<article class="pf-feature-item" id="' + itemId + '">' +
					'<div class="pf-feature-head">' +
						'<div>' +
							'<span class="pf-feature-kicker">' + item.kicker + '</span>' +
							'<h4 class="pf-feature-title">' + item.title + '</h4>' +
						'</div>' +
					'</div>' +
					'<div class="pf-mobile-split">' +
						'<div class="pf-psr-stack">' +
							'<div class="pf-psr-box">' +
								'<span class="pf-psr-label">Problem</span>' +
								'<p class="pf-psr-text">' + item.problem + '</p>' +
							'</div>' +
							'<div class="pf-psr-box">' +
								'<span class="pf-psr-label">Solution</span>' +
								'<p class="pf-psr-text">' + item.solution + '</p>' +
								renderSolutionExtras(item) +
							'</div>' +
							'<div class="pf-psr-box pf-psr-box-result">' +
								'<span class="pf-psr-label">Result</span>' +
								'<p class="pf-psr-text">' + item.result + '</p>' +
							'</div>' +
						'</div>' +
						'<div class="pf-mobile-stage">' +
							'<a href="' + escapeAttr(splitSrc) + '" data-lightbox="image" title="' + escapeAttr(img.title || item.title) + '">' +
								'<img src="' + escapeAttr(splitSrc) + '" alt="' + escapeAttr(img.alt || item.title) + '">' +
							'</a>' +
							(img.caption ? '<div class="pf-screen-caption">' + img.caption + '</div>' : '') +
						'</div>' +
					'</div>' +
				'</article>'
			);
		}

		var wideImg = item.image || {};
		var wideSrc = resolvePath(wideImg.src);
		return (
			'<article class="pf-feature-item" id="' + itemId + '">' +
				'<div class="pf-feature-head">' +
					'<div>' +
						'<span class="pf-feature-kicker">' + item.kicker + '</span>' +
						'<h4 class="pf-feature-title">' + item.title + '</h4>' +
					'</div>' +
				'</div>' +
				renderPsrGrid(item) +
				(wideSrc
					? '<div class="pf-wide-stage">' +
						'<a href="' + escapeAttr(wideSrc) + '" data-lightbox="image" title="' + escapeAttr(wideImg.title || item.title) + '">' +
							'<img src="' + escapeAttr(wideSrc) + '" alt="' + escapeAttr(wideImg.alt || item.title) + '">' +
						'</a>' +
						(wideImg.caption ? '<div class="pf-screen-caption">' + wideImg.caption + '</div>' : '') +
					'</div>'
					: '') +
			'</article>'
		);
	}

	function renderCaseStudy(caseStudy) {
		if (!caseStudy || !caseStudy.items || !caseStudy.items.length) return '';
		var leadHtml = caseStudy.lead ? '<p class="pf-section-lead">' + caseStudy.lead + '</p>' : '';
		var itemsHtml = caseStudy.items.map(renderCaseStudyItem).join('');

		return (
			'<div class="pf-section-block">' +
				'<div class="fancy-title title-bottom-border">' +
					'<h3>' + (caseStudy.heading || 'Case Study — Problem, Solution &amp; Result:') + '</h3>' +
				'</div>' +
				leadHtml +
				itemsHtml +
			'</div>'
		);
	}

	function renderTakeaways(takeaways, isLastBeforeDivider) {
		if (!takeaways || !takeaways.items || !takeaways.items.length) return '';
		var cardsHtml = takeaways.items
			.map(function (t) {
				return (
					'<div class="pf-takeaway-card">' +
						'<span class="pf-takeaway-num">' + t.num + '</span>' +
						'<h4>' + t.title + '</h4>' +
						'<p>' + t.description + '</p>' +
					'</div>'
				);
			})
			.join('');

		return (
			'<div class="pf-section-block' + (isLastBeforeDivider ? ' mb-0' : '') + '">' +
				'<div class="fancy-title title-bottom-border">' +
					'<h3>' + (takeaways.heading || 'Key Takeaways:') + '</h3>' +
				'</div>' +
				'<div class="pf-takeaways-grid">' + cardsHtml + '</div>' +
			'</div>'
		);
	}

	function renderVisualReference(ref) {
		if (!ref || !ref.image || !ref.image.src) return '';
		var img = ref.image;
		var refSrc = resolvePath(img.src);
		var leadHtml = ref.lead ? '<p class="pf-section-lead">' + ref.lead + '</p>' : '';

		return (
			'<div id="' + escapeAttr(ref.id || 'full-visual-reference') + '" class="pf-section-block mb-0">' +
				'<div class="fancy-title title-bottom-border">' +
					'<h3>' + (ref.heading || 'Full Visual Reference:') + '</h3>' +
				'</div>' +
				leadHtml +
				'<div class="pf-fullpage-stage">' +
					'<div class="pf-browser-window">' +
						'<div class="pf-browser-bar">' +
							'<span class="pf-browser-dot"></span>' +
							'<span class="pf-browser-dot"></span>' +
							'<span class="pf-browser-dot"></span>' +
							'<span class="pf-browser-title">' + (img.title || 'Full Landing Page Preview') + '</span>' +
						'</div>' +
						'<a href="' + escapeAttr(refSrc) + '" data-lightbox="image" title="' + escapeAttr(img.title || '') + '">' +
							'<img src="' + escapeAttr(refSrc) + '" alt="' + escapeAttr(img.alt || '') + '">' +
						'</a>' +
					'</div>' +
					(img.caption ? '<div class="pf-screen-caption mt-3">' + img.caption + '</div>' : '') +
				'</div>' +
			'</div>'
		);
	}

	function renderRelatedProjects(catalog, currentSlug) {
		var items = (catalog || []).filter(function (item) {
			return item.slug !== currentSlug;
		});
		if (!items.length) return '';

		var cardsHtml = items
			.map(function (item) {
				var itemUrl = resolvePath(item.url);
				var thumbUrl = resolvePath(item.thumb);
				var fullImgUrl = resolvePath(item.fullImage);
				return (
					'<div class="oc-item">' +
						'<div class="portfolio-item">' +
							'<div class="portfolio-image">' +
								'<a href="' + escapeAttr(itemUrl) + '">' +
									'<img src="' + escapeAttr(thumbUrl) + '" alt="' + escapeAttr(item.title) + '">' +
								'</a>' +
								'<div class="bg-overlay">' +
									'<div class="bg-overlay-content dark" data-hover-animate="fadeIn" data-hover-speed="350">' +
										'<a href="' + escapeAttr(fullImgUrl) + '" class="overlay-trigger-icon bg-light text-dark" data-hover-animate="fadeInDownSmall" data-hover-animate-out="fadeOutUpSmall" data-hover-speed="350" data-lightbox="image" title="' + escapeAttr(item.title) + '"><i class="icon-line-plus"></i></a>' +
										'<a href="' + escapeAttr(itemUrl) + '" class="overlay-trigger-icon bg-light text-dark" data-hover-animate="fadeInDownSmall" data-hover-animate-out="fadeOutUpSmall" data-hover-speed="350"><i class="icon-line-ellipsis"></i></a>' +
									'</div>' +
									'<div class="bg-overlay-bg dark" data-hover-animate="fadeIn" data-hover-speed="350"></div>' +
								'</div>' +
							'</div>' +
							'<div class="portfolio-desc">' +
								'<h3><a href="' + escapeAttr(itemUrl) + '">' + item.title + '</a></h3>' +
								'<span>' + item.category + '</span>' +
							'</div>' +
						'</div>' +
					'</div>'
				);
			})
			.join('');

		return (
			'<h4 class="pf-related-heading">Related Projects:</h4>' +
			'<div id="oc-portfolio" class="owl-carousel portfolio-carousel carousel-widget" data-margin="20" data-pagi="false" data-autoplay="5000" data-items-xs="1" data-items-sm="2" data-items-md="3" data-items-xl="4">' +
				cardsHtml +
			'</div>'
		);
	}

	function bindInteractiveTabs(root) {
		var viewBtns = root.querySelectorAll('.pf-view-btn');
		viewBtns.forEach(function (btn) {
			btn.addEventListener('click', function () {
				var targetId = btn.getAttribute('data-target');
				var viewMode = btn.getAttribute('data-view');
				var targetEl = document.getElementById(targetId);
				if (!targetEl) return;

				targetEl.setAttribute('data-active-view', viewMode);
				var siblings = btn.parentElement.querySelectorAll('.pf-view-btn');
				siblings.forEach(function (sib) { sib.classList.remove('is-active'); });
				btn.classList.add('is-active');
			});
		});
	}

	function reinitCanvasPlugins() {
		if (window.SEMICOLON) {
			if (SEMICOLON.initialize && typeof SEMICOLON.initialize.lightbox === 'function') {
				SEMICOLON.initialize.lightbox();
			}
			if (SEMICOLON.widget) {
				if (typeof SEMICOLON.widget.carousel === 'function') {
					SEMICOLON.widget.carousel();
				}
				if (typeof SEMICOLON.widget.hoverAnimation === 'function') {
					SEMICOLON.widget.hoverAnimation();
				}
			}
		}
	}

	function updateHeaderAndNav(project) {
		if (project.documentTitle) {
			document.title = project.documentTitle;
			var ogTitle = document.querySelector('meta[property="og:title"]');
			if (ogTitle) ogTitle.setAttribute('content', project.documentTitle);
		}
		if (project.metaDescription) {
			var metaDesc = document.querySelector('meta[name="description"]');
			if (metaDesc) metaDesc.setAttribute('content', project.metaDescription);
			var ogDesc = document.querySelector('meta[property="og:description"]');
			if (ogDesc) ogDesc.setAttribute('content', project.metaDescription);
		}
		var titleEl = document.getElementById('pf-page-title');
		if (titleEl && project.pageTitle) {
			titleEl.textContent = project.pageTitle;
		}

		var nav = project.navigation || {};
		var prevEl = document.getElementById('nav-prev-project');
		var allEl = document.getElementById('nav-all-projects');
		var nextEl = document.getElementById('nav-next-project');

		if (prevEl && nav.prevUrl) {
			prevEl.setAttribute('href', resolvePath(nav.prevUrl));
			if (nav.prevTitle) prevEl.setAttribute('title', nav.prevTitle);
		}
		if (allEl && nav.allUrl) {
			allEl.setAttribute('href', resolvePath(nav.allUrl));
		}
		if (nextEl && nav.nextUrl) {
			nextEl.setAttribute('href', resolvePath(nav.nextUrl));
			if (nav.nextTitle) nextEl.setAttribute('title', nav.nextTitle);
		}
	}

	function initPortfolioDetail() {
		var root = document.getElementById('portfolio-detail-root');
		if (!root) return;

		var slug = resolveProjectSlug();
		fetch(resolvePath('data/portfolio-details.json'))
			.then(function (res) {
				if (!res.ok) throw new Error('Failed to load portfolio-details.json');
				return res.json();
			})
			.then(function (data) {
				var project = (data.projects || {})[slug];
				if (!project) {
					root.innerHTML = '<p class="text-center py-5">Project not found.</p>';
					return;
				}

				updateHeaderAndNav(project);
				root.classList.toggle('pf-theme-warm', project.stageTheme === 'warm');

				var hasVisualRef = Boolean(project.visualReference && project.visualReference.image);
				var divider = '<div class="divider divider-center"><i class="icon-circle"></i></div>';

				root.innerHTML =
					renderTopOverview(project) +
					divider +
					renderOutcomeImpact(project.outcomeImpact) +
					renderCaseStudy(project.caseStudy) +
					renderTakeaways(project.keyTakeaways, !hasVisualRef) +
					renderVisualReference(project.visualReference) +
					divider +
					renderRelatedProjects(data.relatedCatalog, slug);

				bindInteractiveTabs(root);
				reinitCanvasPlugins();
			})
			.catch(function (err) {
				console.error('Portfolio detail render error:', err);
			});
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', initPortfolioDetail);
	} else {
		initPortfolioDetail();
	}
})();
