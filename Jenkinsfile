pipeline {
    agent any

    stages {
        stage('Checkout') {
            steps {
                git branch: 'main',
                    url: 'https://github.com/vamshi-1216/sample_hospital.git'
            }
        }

        stage('Install Dependencies') {
            steps {
                sh 'npm install'
            }
        }

        stage('Build Frontend') {
            steps {
                sh 'npm run build'
            }
        }

        stage('Deploy Frontend') {
            steps {
                sh 'sudo systemctl reload nginx'
            }
        }

        stage('Restart Backend') {
            steps {
                sh 'sudo systemctl restart carepoint'
            }
        }
    }
}
