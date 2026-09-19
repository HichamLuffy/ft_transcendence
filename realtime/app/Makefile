all:
	docker stop uv-fastapi-test
	docker container rm uv-fastapi-test 
	docker rm -f my-uv-fastapi-app
# 	docker build -t my-uv-fastapi-app .
# 	docker ps -a
# 	docker run --name uv-fastapi-test -d -p 8000:8000 my-uv-fastapi-app
# # 	docker run --name uv-fastapi-test -d -p 8000:8000 -v $(pwd):/app my-uv-fastapi-app
# 	docker logs uv-fastapi-test
# 	curl http://localhost:8000/ 


up:
	docker compose -f ./docker-compose.yml up   -d --build
down:
	
	@docker compose -f ./docker-compose.yml down
clean:
	@docker compose -f ./docker-compose.yml down --rmi all -v
	@docker system prune -af --volumes
