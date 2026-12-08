def withDockerHub(String action) {
    withCredentials([usernamePassword(
        credentialsId: 'dockerhub-credentials',
        usernameVariable: 'HUB_USER',
        passwordVariable: 'HUB_TOKEN'
    )]) {
        withEnv(["REGISTRY_ACTION=${action}"]) {
            sh 'bash scripts/docker-hub.sh'
        }
    }
}

pipeline {
    agent { label 'projectflow-linux' }

    options {
        skipDefaultCheckout(true)
        disableConcurrentBuilds()
        timeout(time: 45, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '15'))
    }

    triggers { pollSCM('H/5 * * * *') }

    parameters {
        string(name: 'DOCKERHUB_NAMESPACE_OVERRIDE', defaultValue: '', description: 'Override the configured Docker Hub user or organization')
        string(name: 'PROJECTFLOW_PORT', defaultValue: '8082', description: 'Local deployment port')
        string(name: 'PROJECTFLOW_PUBLIC_URL', defaultValue: 'http://localhost:8082', description: 'Public frontend origin')
    }

    environment {
        COMPOSE_PROJECT_NAME = 'projectflow-release'
        CI = 'true'
    }

    stages {
        stage('Checkout') {
            steps {
                deleteDir()
                script {
                    def revision = checkout scm
                    env.IMAGE_TAG = "${revision.GIT_COMMIT}-${env.BUILD_NUMBER}"
                    def namespace = params.DOCKERHUB_NAMESPACE_OVERRIDE?.trim() ?: env.PROJECTFLOW_DOCKERHUB_NAMESPACE?.trim()
                    env.DOCKERHUB_NAMESPACE = namespace ?: ''
                    echo "Branch ${revision.GIT_BRANCH}, commit ${revision.GIT_COMMIT}, build ${env.BUILD_NUMBER}"
                }
            }
        }

        stage('Install Dependencies') {
            steps {
                sh '''
                    mkdir -p reports
                    npm --prefix frontend ci
                    npm --prefix backend ci
                    python3 -m venv verification-service/.venv
                    verification-service/.venv/bin/python -m pip install -r verification-service/requirements-dev.txt
                '''
            }
        }

        stage('Quality Checks and Tests') {
            parallel {
                stage('React') {
                    steps {
                        dir('frontend') {
                            sh '''
                                npm run lint
                                npm run typecheck
                                npm test -- --reporter=default --reporter=junit --outputFile.junit=../reports/frontend.xml --coverage
                            '''
                        }
                    }
                }
                stage('Express') {
                    steps {
                        dir('backend') {
                            sh '''
                                npm run lint
                                npm run typecheck
                                npm test -- --reporter=default --reporter=junit --outputFile.junit=../reports/backend.xml --coverage
                            '''
                        }
                    }
                }
                stage('Flask') {
                    steps {
                        dir('verification-service') {
                            sh '''
                                .venv/bin/python -m pytest --junitxml=../reports/verifier.xml \
                                    --cov=app --cov=services --cov-report=term-missing --cov-report=xml:../reports/verifier-coverage.xml
                            '''
                        }
                    }
                }
            }
        }

        stage('Build Applications') {
            steps {
                sh '''
                    npm --prefix frontend run build
                    npm --prefix backend run build
                    test -s frontend/dist/index.html
                    test -s backend/dist/server.js
                '''
            }
        }

        stage('Build Docker Images') {
            steps {
                sh '''
                    case "$DOCKERHUB_NAMESPACE" in
                        ''|[!a-z0-9]*|*[!a-z0-9_-]*)
                            echo "Configure PROJECTFLOW_DOCKERHUB_NAMESPACE or enter a valid namespace override." >&2
                            exit 2
                            ;;
                    esac
                    docker build -t "$DOCKERHUB_NAMESPACE/projectflow-frontend:$IMAGE_TAG" frontend
                    docker build -t "$DOCKERHUB_NAMESPACE/projectflow-backend:$IMAGE_TAG" backend
                    docker build -f verification-service/Dockerfile -t "$DOCKERHUB_NAMESPACE/projectflow-verifier:$IMAGE_TAG" .
                    for image in frontend backend verifier; do
                        docker image inspect --format '{{.Id}} {{join .RepoTags ", "}}' "$DOCKERHUB_NAMESPACE/projectflow-$image:$IMAGE_TAG"
                    done > reports/images-built.txt
                '''
            }
        }

        stage('Push to Docker Hub') {
            steps { script { withDockerHub('push') } }
        }

        stage('Pull Published Images') {
            steps { script { withDockerHub('pull') } }
        }

        stage('Deploy') {
            steps {
                withCredentials([file(credentialsId: 'projectflow-db-env', variable: 'DB_ENV_FILE')]) {
                    sh 'IMAGES_ALREADY_PULLED=1 VERIFY_AFTER_DEPLOY=0 bash scripts/deploy.sh'
                }
            }
        }

        stage('Automated Deployment Verification') {
            steps {
                withCredentials([file(credentialsId: 'projectflow-db-env', variable: 'DB_ENV_FILE')]) {
                    sh 'bash -o pipefail -c "bash scripts/verify-deployment.sh 2>&1 | tee reports/deployment.txt"'
                }
            }
        }
    }

    post {
        always {
            archiveArtifacts artifacts: 'reports/**,frontend/coverage/**,backend/coverage/**', allowEmptyArchive: true
            junit testResults: 'reports/frontend.xml,reports/backend.xml,reports/verifier.xml', allowEmptyResults: true
        }
        success { echo 'ProjectFlow deployment verified.' }
        unsuccessful { echo 'Pipeline did not verify a successful deployment. Review the failing stage and archived reports.' }
        cleanup { deleteDir() }
    }
}
