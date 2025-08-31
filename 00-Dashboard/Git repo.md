
#  Go to your vault folder
/Users/rameshbabu/data/projects/systech/nexus/nexus-vault
You should only access this folder 

This is obsidian folder,  .obsidian other than 
.DS_Store
.obsidian/workspace.json
.obsidian/workspace-mobile.json
.obsidian/cache/
.obsidian/graph.json
.obsidian/trash/
Files and folder  need to in git repo

### Here is git remote repo url
git@github.com:Rameshbabupv/nexus-vault.git

there is going to be only one main/master branch 


# Git LFS 
Folder  _ assets will have large files can you create LFS 

```bash 
git lfs install
git lfs track "*.pdf" "*.png" "*.jpg" "*.mp4" "*.zip"
git add .gitattributes
git add .
git commit -m "Enable Git LFS for large assets"
git push
```

Before making any changes, you should give me detail plans 
