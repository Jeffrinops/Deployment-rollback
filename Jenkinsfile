
pipeline {
    agent any

    parameters {
        choice(
            name: 'VERSION',
            choices: ['v1', 'v2'],
            description: 'Select the application version to deploy'
        )
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
                echo "Source code pulled from GitHub"
            }
        }

        stage('Prepare Environment') {
            steps {
                script {
                    if (params.VERSION == 'v1') {
                        withCredentials([
                            file(credentialsId: 'food-v1-backend-env',
                                 variable: 'V1_ENV')
                        ]) {
                            sh '''
                                cp "$V1_ENV" v1/backend/.env
                            '''
                        }
                    } else {
                        withCredentials([
                            file(credentialsId: 'food-v2-backend-env',
                                 variable: 'V2_ENV')
                        ]) {
                            sh '''
                                cp "$V2_ENV" v2/backend/.env
                            '''
                        }
                    }
                }
            }
        }

        stage('Deploy') {
            steps {
                echo "Deploying ${params.VERSION}"
                sh '''
                    bash scripts/deploy.sh "${VERSION}"
                '''
            }
        }
    }

    post {
        success {
            echo "Deployment pipeline completed."
        }

        failure {
            echo "Deployment pipeline failed. Check the console output."
        }

        always {
            sh '''
        rm -f v1/backend/.env
        rm -f v2/backend/.env
    '''
    echo "Temporary environment files cleaned."
        }
    }
}
