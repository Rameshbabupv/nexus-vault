---
tags:
  - notes
---
Please read this document at: `/Users/rameshbabu/data/projects/systech/nexus/nexus-vault/00-Dashboard/My Notes and Reminder.md`

## **you can only access files from : **
- /Users/rameshbabu/data/projects/systech/nexus/nexus-vault
- /Users/rameshbabu/data/projects/systech/nexus/nexus-backend
- under .gitignore make sure you add ` /Users/rameshbabu/data/projects/systech/nexus/nexus-vault` this should not go into github, it has its own doc repo
- 
## My Notes 
- Check the model understood `docs/chat_history`, it should have detailed response and datetime should be current datetime in Eastern time zone
- you have to tell me what model are you using for this current task
- follow git-flow always start new `features` branch
- if need use `Serena` MCP to get the context - run `Read the initial instructions`
- ALWAYS ALWAYS: this project is **Test Driven Development TDD**. make sure tests are created and it fails, then develop the feature and make sure it runs all the test and all should pass 

## Frontend Directions 
- I am maintaing docuements under `/Users/rameshbabu/data/projects/systech/nexus/nexus-vault`
you are allowed only to access there anytihng related to frontend devleopments .
- all your project codes are in `/Users/rameshbabu/data/projects/systech/nexus/nexus-frontend` 
- Documents and and code has its own github repo., DO NOT , DO NOT mix the repo. 
- please check these in your memory , if it is not there, please update your memory 
- 

## **Architectural  decision Confirmations**
- Currently we are developing simple only one DB architecture
- we are going to build one Monolithic backend with spring boot 
- Since it is GraphQL ,  there are very less end points, we can build and deploy this applicaiton to small clients 
- DB need to run on podman
- backend Springboot will be also running in podman 
- We need to create MCP for postgres sql and agent will be handling all the creation and 


## Claude-code Response for above Notes 
- ( please add your agreement with your understanding - please discuss if there is any disagreements )

 please give me shor and precise direct to me , so that when I start new session, I can guide claude session for front end. you include    │
│   onlyneccessary thiggs related to frontend archtech , so that I can guide and work with front end sessions                                 │

FRONTEND-SESSION-STARTUP-GUIDE


# DB info : 
  - pgAdmin: admin@example.com / admin
  - PostgreSQL: admin / secret on localhost:5432
  - Databases: nexus_hrms_dev, nexus_hrms_test, mydb, postgres
  - Container: pgdb with volume pgdata
  - Connection host for pgAdmin: host.containers.internal:5432

### Podman + Postgres + pgAdmin Setup (Mac)

- **pgAdmin Web UI Login:**  
  - Email: `admin@example.com`  
  - Password: `admin`  

- **Postgres Container (pgdb):**  
  - Username: `admin`  
  - Password: `secret`  
  - Default DB: `mydb`  
  - Other DBs: `nexus_hrms_dev`, `nexus_hrms_test`, `postgres`  
  - Volume: `pgdata` → `/var/lib/postgresql/data`  

- **Connection from pgAdmin to Postgres:**  
  - Host: `host.containers.internal`  
  - Port: `5432`  
  - Maintenance DB: `postgres` (or `mydb`)  
  - User/Pass: `admin / secret`  

- **Useful commands:**  
  - Logs: `podman logs --tail=50 pgdb`  
  - Inspect env: `podman inspect pgdb --format '{{range .Config.Env}}{{println .}}{{end}}'`  
  - Exec into DB: `podman exec -it pgdb psql -U admin -d mydb`  

- **One-liner SQL: List user tables (exclude system schemas):**  
  ```sql
  SELECT table_schema, table_name FROM information_schema.tables WHERE table_schema NOT IN ('pg_catalog','information_schema') ORDER BY 1,2;
```

