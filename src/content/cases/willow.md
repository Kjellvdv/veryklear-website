---
title: "How willow.co publishes every week in two languages"
summary: "Willow's site has hundreds of pages in English and Dutch, and at least ten new ones go live every week. A system drafts from Willow's own context, I review the work I'm in charge of, and colleagues can publish to the same standard without waiting for me."
numbers:
  - value: "1–2 hours → 15 min"
    label: "to produce a customer story, from handwork to review"
  - value: "+300%"
    label: "weekly search clicks to the guides since their rebuild, from about 5 to over 20"
  - value: "Hundreds"
    label: "of pages moved off Webflow at once, without losing search clicks"
published_at: 2026-12-23
client: Willow
lang: en
# Not approved yet (2026-12-23): Kjell reviews the wording on this page, then Willow. Don't deploy before both.
# Text is word for word ~/brands/very-klear/projects/case-studies/willow/drafts/willow-en.md.
---

## A site of hundreds of pages one person had to keep current

Willow sells an AI social media tool to professional-services firms: accountants, law firms, recruiters, IT companies and consultancies, mostly in Belgium and the Netherlands. Willow is a client. I joined in March 2024 in customer success and now run its marketing as a freelancer, so the website is my job.

In the summer of 2026 Willow rebuilt that website. Ludwig, the CEO, designed it, and I built it in Claude as plain HTML files instead of pages in Webflow. It went live on 7 August. By then the English site alone ran to hundreds of pages: customer stories, blog posts, course chapters, comparison pages and help articles, each with a Dutch version.

That's a lot of pages for one marketer to keep accurate, let alone grow. But with every page now a file instead of an entry in a CMS, an AI tool could draft and edit pages directly, and every change could be checked before it went live.

## Writing Willow down before automating anything

I'd tried automating Willow's blog before, in 2025, and it hadn't worked. The tools were fine. What they lacked was anything to write from, so the drafts came back sounding like every other social media company.

So the first job after launch was writing Willow down. Next to the website files now sits the context a good writer would otherwise keep in their head: how each type of page is built, a glossary of the terms Willow uses in English and Dutch, the house style, Willow's positioning, voice and proof points, and a running log, thousands of lines long, that records which calls were already made and why. The AI reads all of it before it drafts anything, and so do I when I've forgotten why we did something.

On top of that context sit a handful of written instructions, one per job, that tell the AI how to do that job. The one for customer stories, for instance, gathers what Willow already knows about a customer from HubSpot, Chargebee, call transcripts and the customer's own site, then writes the page from a fixed template. I've been writing those stories every week since 2025, but the process was more disconnected in the beginning, and each one took me one to two hours of handwork. Now that the site is built with Claude and goes live through Netlify, it's a lot easier, and a story takes about a quarter of an hour of review. Each one goes to the customer before it goes live, and not every customer says yes, which is their call to make. Blog posts run through a separate pipeline that works from a list of planned posts and drafts each one for review. The first post it drafted from start to finish went live on 21 August, after I'd read and approved it.

## Every page passes the same checks before it goes live

Nothing I'm in charge of reaches willow.co without me reading it first. Every draft waits in a holding copy of the site, and it only goes live once I approve it. That review is where I fix the angle, cut what doesn't sound like Willow and check every claim against its source.

The repetitive checks run on their own, though, because I'd miss them by hand on the forty-third page. The most useful one compares each Dutch page with its English original and flags any that no longer match in structure. It earned its place on its first run, when it caught nine Dutch pages that had drifted. A second check reads batches of Dutch pages against the English every week to catch meaning that slipped in translation, and others catch the wrong term or a page that breaks the site's design.

The rules also tighten whenever something gets through. In November, for example, the customer story instructions started requiring a source for every specific claim in a story, not just for the numbers.

## A content system that grows with the site and the team

In October and November 2026 alone, willow.co gained well over a hundred pages across both languages. Most of them were new blog posts, around four a week, each with its Dutch version, such as guides to choosing a social media tool for accounting firms or law firms. On top of the blog came six industry pages, from law to construction, which went live over two days in November, and three new comparison pages that went live on a single day, plus Willow's 2026 State of SME LinkedIn report in both languages.

I approved most of those posts myself. The rest came from Ali, a colleague, and from Ludwig, who likes to jump in with a series of his own. Ludwig brings the research and the content, and my setup takes care of how it reads and looks, so his posts pass the same checks as mine. I don't always have time to read them before they go live, and I don't always have to, because the instructions and the checks already hold them to the standard. Ali also rebuilt Willow's free LinkedIn text formatter in both languages, on the same setup and without needing me to build it. So the system scales in two directions. A new page type needs its template and instructions once, and after that each new page is mostly a matter of review. And a new person can publish on day one, because the context they'd otherwise have to learn is already written down.

## More people find the guides since their rebuild

Willow also has three free social media guides, with more than sixty lessons in English and as many in Dutch. In August we moved them over from Webflow as they were, even though some of the advice had aged. Then, at the end of November, I went through all of them with the same system. Every lesson got corrected, several were rewritten, and each guide now ends in quizzes and a certificate.

More people started finding them within weeks. Between the launch and the rebuild, the guides brought in about five clicks a week. In the four weeks from 23 November that became about 21, an increase of more than 300%. It's also more than the roughly 13 a week they had on the old site. Those are small numbers, and it's only been a month, but they come from people looking for exactly what the lessons teach.

## Search held through the move

A relaunch that moves several hundred pages can cost a site its search traffic for months. Willow's held, with about 900 clicks from Google in the four weeks before the switch on 7 August and about the same in the four weeks after. It stayed around that level through the autumn, while we kept adding pages every week.

Clicks then rose fast in December, to about 1,600 in four weeks. I don't count that as a result of this work yet, because part of it comes from people looking for a payment app with almost the same name. Most of this autumn's blog posts are also only weeks old, so it's too early to say what they'll add.

## What I'd do differently

I'd build the foundation before automating anything. In 2025 I built two n8n flows for Willow's blog. One rewrote old posts into a question-and-answer format meant to do better in AI search, and because I let it run without reviewing each post, the results came back average: some better, some worse, most unchanged. The other turned blog posts into social content. It worked, but getting posts and images from n8n into Webflow never ran smoothly, so it cost nearly as much time as it saved.

In 2026 the order flipped. First the site moved out of the CMS, then the context got written down, then the instructions came, and only then the automation, with me reviewing what it drafts. That order took a full rebuild and a reviewer who reads both English and Dutch, and I'd start in the same order every time.
