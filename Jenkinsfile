pipeline {
    agent any

    stages {
        stage('Checkout') {
            steps {
                git branch: 'master',
                    url: 'https://github.com/vamshi-1216/sample_hospital.git'
            }
        }

        stage('Deploy CarePoint') {
            steps {
                sh 'sudo /usr/local/bin/deploy-carepoint'
            }
        }
    }
}
