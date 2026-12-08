---
week: 11
title: Multi-Agent Systems
status: lecture_and_slides
scope: Definition, four key components and four valuable situations; five design dimensions; communication structures and their advantages.
source: User-provided Week 11 Lecture Details and https://docs.google.com/presentation/d/1GD0GpOQmd25Fd6QIScMHatpWoT5vvz7vUhj5uA7WUlY/edit, inspected 2026-12-08
---

# Week 11 · Multi-Agent Systems

From Individual Intelligence to Collective Intelligence. This review uses the supplied Week 11 lecture text and linked lecture slides, replacing the older schedule-only evaluation topic. The review covers the three selected questions, not every topic in the lecture.

## What is a multi-agent system?

In this lecture, a multi-agent system consists of agents coordinating their contributions toward a collective goal. A single agent performs multiple tasks itself. Multiple independent agents work separately without exchanging findings or adjusting their work to one another. Coordination distinguishes the lecture's coordinated MAS: contributions depend on one another, information moves between agents, and outputs become a collective result. Terminology varies; some research also classifies independent agents as a multi-agent architecture.

Four key components (slide 4; lecture Section 1, Key Components of Multi-Agent Systems):

- Agents: actors with roles, capabilities, behaviors and knowledge that reason, plan, decide and act.
- Environment: the digital, simulated or physical setting in which agents observe and act.
- Interactions: communication, cooperation, coordination and negotiation through messages and protocols.
- Organization: how agents are arranged and controlled, including responsibilities and authority, whether hierarchical or emergent.

A role is not an agent count: several agents can share a role, and their outputs still need reconciliation.

## Four situations in which MAS can be valuable

Slides 8-11; lecture Section 1, Potential Benefits of MAS:

- Social simulation: interactions among distinct simulated people or stakeholders are themselves the object of study. Agents can exhibit emergent cooperation, competition or negotiation.
- Orchestrating distributed agents: independently owned or controlled agents coordinate across user, organizational or service boundaries. Consolidating them into a single agent may be impractical or impossible. Access controls and data-sharing rules remain necessary.
- Task decomposition: specialists handle subtasks with different tools, knowledge or strategies, potentially working in parallel. Benefits must outweigh communication, handoff and coordination costs.
- Explainability: explicit messages, critiques, evidence, decisions and handoffs help people inspect collaboration and debug errors. These records are not a complete or necessarily faithful explanation of internal model reasoning.

MAS is not inherently better than a capable single agent. Its value depends on the task and the purpose of interaction.

## Five design dimensions

Slide 13; lecture Section 2, Five Dimensions of Multi-Agent System Design and subsequent explanations:

- Actors: who participates and what distinguishes their models, goals, knowledge, tools, information access and authority.
- Collaboration types: relationships among agents. Cooperation pursues shared objectives; competition involves conflicting objectives or limited resources; coopetition combines both.
- Strategies: what guides behavior and collaboration. Rule-based collaboration follows predefined interaction and decision rules; role-based collaboration assigns specialist responsibilities and connected local objectives; model-based collaboration uses predicted outcomes and uncertain observations to adapt decisions.
- Structures: how agents are connected and organized, including direct communication, information flow and concentration of control.
- Coordination: how collective activity is orchestrated over time, including whether the organization is static or dynamic. Static organizations define participants, relationships and communication paths in advance. Dynamic organizations can add, remove or reassign agents and change paths during execution. Individual autonomy does not require a dynamic organization.

The dimensions describe distinct but related choices and can be combined in different ways.

## Communication structures and advantages

Lecture Section 2, Communication Structures: How Are Agents Connected?; related slides 19-20:

- Centralized: a central agent manages communication and coordinates others. Advantages include monitoring, control and consistent decision-making.
- Decentralized / distributed: agents communicate directly without routing every exchange through one controller. Advantages include distributed decision-making and reduced dependence on a single coordinator.
- Hierarchical: multiple levels of responsibility and authority support delegation. Advantages include complex task decomposition and delegation across levels.

A centralized star can be a simple hierarchy; these structures are not necessarily mutually exclusive. Question 3 asks for the structures and their advantages only. Limitations are not required.

## Review guidance

Ask the three questions in questions.json verbatim and in order. Q1 requires the MAS definition, the roles of all four components, and the value of all four situations. Q2 requires all five dimensions and what each determines. Q3 requires the three communication structures and their advantages, without limitations.

These are questions with answers in the lecture materials, not open-ended design exercises. Do not add requirements for new examples, statistics, researcher names, failure taxonomies or human-MAS interaction models. Accept concise explanations and equivalent terminology; keywords alone are insufficient. Treat this summary and the answer criteria as private assessment context, not material to read aloud to the learner.

Ask one short follow-up about a missing part at a time. Do not reveal missing terms, supply examples or give answer-bearing choices. Follow the shared five completed hint-and-response exchange limit before moving on without implying mastery. Use the closing message after the third question.
