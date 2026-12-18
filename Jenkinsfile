// D4.2 Frontend pipeline. No credentials in this file: everything comes from the Jenkins Credentials store.
// Credentials needed (names only):
//   ec2-ssh-key    (SSH Username with private key, user: ubuntu)
//   frontend-host  (Secret text: frontend EC2 public IP/DNS)
//   backend-url    (Secret text: e.g. http://<backend-private-ip>:5000)
pipeline {
    agent any
    options { timestamps() }

    environment {
        APP_DIR  = '/opt/task-frontend'
        SSH_USER = 'ubuntu'
        SSH_OPTS = '-o StrictHostKeyChecking=accept-new'
    }

    stages {
        stage('Checkout') {
            steps { checkout scm }
        }

        stage('Validate') {
            // Static app: no unit tests or linter, so check the files the image needs exist.
            steps {
                sh 'test -f index.html && test -f app.js && test -f default.conf.template && test -f Dockerfile'
            }
        }

        stage('Deploy to frontend EC2') {
            steps {
                withCredentials([string(credentialsId: 'frontend-host', variable: 'FE_HOST'),
                                 string(credentialsId: 'backend-url',   variable: 'BACKEND_URL')]) {
                    sshagent(credentials: ['ec2-ssh-key']) {
                        // Single-quoted: the shell expands the variables, Groovy never sees the values.
                        sh '''
                            ssh $SSH_OPTS $SSH_USER@$FE_HOST "sudo mkdir -p $APP_DIR && sudo chown $SSH_USER $APP_DIR"
                            rsync -az --delete --exclude .git -e "ssh $SSH_OPTS" ./ $SSH_USER@$FE_HOST:$APP_DIR/
                            ssh $SSH_OPTS $SSH_USER@$FE_HOST "cd $APP_DIR \
                              && sudo docker build -t task-frontend . \
                              && (sudo docker rm -f task-frontend || true) \
                              && sudo docker run -d --name task-frontend --restart unless-stopped \
                                   -p 80:80 -e BACKEND_URL=$BACKEND_URL task-frontend"
                        '''
                    }
                }
            }
        }

        stage('Smoke test') {
            steps {
                withCredentials([string(credentialsId: 'frontend-host', variable: 'FE_HOST')]) {
                    // --fail makes curl exit non-zero on any HTTP error, so the build fails on non-200.
                    sh 'curl --fail --silent --show-error --retry 5 --retry-delay 3 --retry-all-errors -o /dev/null -w "frontend HTTP %{http_code}\\n" http://$FE_HOST/'
                }
            }
        }
    }

    post {
        success { echo 'Frontend deployed and smoke test passed.' }
        failure { echo 'Frontend pipeline FAILED - check the stage logs above.' }
    }
}
