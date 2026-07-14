# Participant Guide

## TechSprint 2026 Team Assignment

This guide helps team members collaborate on the GitHub Classroom repository for UniVerse.

## Useful Links

- GitHub Classroom Link: https://classroom.github.com/a/Y9iW-vs6
- Demonstration Videos: https://drive.google.com/drive/folders/1gJgVDXgXh_6MCyiTPLQZ3PELdqIZpV88?usp=drive_link
- Google Tech Setup Guide: https://docs.google.com/document/d/18CCbU5NYa7SxY9wyShBPaxaUBElHA4HKcgkOGqnzRu4/edit?usp=sharing

## Team Lead Setup

```bash
git clone <classroom-repo-link> .
git pull
git add .
git commit -m "Initial project setup"
git push origin main
```

## Team Member Setup

```bash
git clone <team-repo-link> .
git pull origin main
git add .
git commit -m "Your feature"
git push origin main
```

## Git Setup

```bash
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

## Daily Workflow

```bash
git pull origin main
# Make changes
git status
git add .
git commit -m "Describe your change"
git push origin main
```

## Helpful Commands

```bash
git status
git log --oneline
git diff
git diff --staged
git branch
git checkout -b <branch-name>
git stash
git stash pop
```

## Merge Conflict Flow

```bash
git pull origin main
# Resolve conflicted files in the editor
git add <resolved-files>
git commit -m "Resolve merge conflicts"
git push origin main
```

Happy hacking.
